import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { currentUser, unauthenticated, isAdmin, forbidden } from '../../shared/guard.ts';

/**
 * Import administrateur des données d'une société cotée (analyse technique et fondamentale).
 * Jeux de données : PRICES (cours), DIVIDENDS, FINANCIALS (états financiers), DOCUMENTS (liens vers les publications).
 * Les lignes déjà présentes (même clé) sont ignorées ; les lignes invalides sont renvoyées avec leur motif.
 * Aucune donnée n'est récupérée sur un site tiers : seules les lignes fournies par l'administrateur sont enregistrées.
 */
const MAX_ROWS = 500;
const DOC_TYPES = ['RAPPORT_ANNUEL', 'ETATS_FINANCIERS', 'RAPPORT_SEMESTRIEL', 'RAPPORT_TRIMESTRIEL', 'AUTRE'];

const num = (v: unknown): number | null => {
  if (v === '' || v == null) return null;
  const n = typeof v === 'number' ? v : Number(String(v).replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
const isoDate = (v: unknown): string | null => {
  const s = String(v ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const t = Date.parse(s);
  return Number.isFinite(t) && s >= '1990-01-01' && s <= '2100-12-31' ? s : null;
};
const year = (v: unknown): number | null => {
  const n = num(v);
  return n != null && Number.isInteger(n) && n >= 1990 && n <= 2100 ? n : null;
};

type Parsed = { ok: Record<string, unknown> } | { error: string };

const DATASETS: Record<string, { entity: string; keyField: string; parse: (r: any, symbol: string) => Parsed }> = {
  PRICES: {
    entity: 'SecurityPrice', keyField: 'date',
    parse: (r, symbol) => {
      const date = isoDate(r.date); const close = num(r.close); const volume = num(r.volume);
      if (!date) return { error: 'date invalide (AAAA-MM-JJ)' };
      if (close == null || close <= 0) return { error: 'cours de clôture invalide' };
      return { ok: { symbol, date, close, ...(volume != null && volume >= 0 ? { volume: Math.round(volume) } : {}), source: 'import' } };
    },
  },
  DIVIDENDS: {
    entity: 'SecurityDividend', keyField: 'fiscal_year',
    parse: (r, symbol) => {
      const fiscal_year = year(r.fiscal_year); const net_amount = num(r.net_amount);
      if (!fiscal_year) return { error: 'exercice invalide' };
      if (net_amount == null || net_amount < 0) return { error: 'dividende net invalide' };
      const pd = r.payment_date ? isoDate(r.payment_date) : null;
      if (r.payment_date && !pd) return { error: 'date de paiement invalide (AAAA-MM-JJ)' };
      return { ok: { symbol, fiscal_year, net_amount, ...(pd ? { payment_date: pd } : {}), source: 'import' } };
    },
  },
  FINANCIALS: {
    entity: 'SecurityFinancial', keyField: 'fiscal_year',
    parse: (r, symbol) => {
      const fiscal_year = year(r.fiscal_year);
      if (!fiscal_year) return { error: 'exercice invalide' };
      const out: Record<string, unknown> = { symbol, fiscal_year, source: 'import' };
      let any = false;
      for (const f of ['revenue', 'net_income', 'equity', 'total_assets', 'net_debt', 'shares_outstanding']) {
        const n = num(r[f]);
        if (n != null) { out[f] = n; any = true; }
      }
      return any ? { ok: out } : { error: 'aucune valeur financière renseignée' };
    },
  },
  DOCUMENTS: {
    entity: 'SecurityDocument', keyField: 'url',
    parse: (r, symbol) => {
      const url = String(r.url ?? '').trim();
      const title = String(r.title ?? '').trim().slice(0, 200);
      if (!/^https:\/\/[^\s]+$/i.test(url)) return { error: 'lien https invalide' };
      if (!title) return { error: 'intitulé manquant' };
      const doc_type = DOC_TYPES.includes(String(r.doc_type)) ? String(r.doc_type) : 'AUTRE';
      const fiscal_year = r.fiscal_year ? year(r.fiscal_year) : null;
      const pd = r.published_at ? isoDate(r.published_at) : null;
      return { ok: { symbol, title, doc_type, url, ...(fiscal_year ? { fiscal_year } : {}), ...(pd ? { published_at: pd } : {}) } };
    },
  },
};

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await currentUser(base44);
    if (!user) return unauthenticated();
    if (!isAdmin(user)) return forbidden('Réservé aux administrateurs');

    const { dataset, rows } = await req.json().catch(() => ({}));
    const def = DATASETS[dataset];
    if (!def) return Response.json({ error: 'Jeu de données invalide' }, { status: 400 });
    if (!Array.isArray(rows) || rows.length === 0 || rows.length > MAX_ROWS) {
      return Response.json({ error: `Fournissez entre 1 et ${MAX_ROWS} lignes par envoi` }, { status: 400 });
    }

    const sr = base44.asServiceRole;
    const { items: securities } = await sr.entities.Security.filter({ security_type: 'ACTION' }, { limit: 500 });
    const symbols = new Set(securities.map((s: any) => s.symbol));

    const rejected: { line: number; reason: string }[] = [];
    const bySymbol = new Map<string, Record<string, unknown>[]>();
    rows.forEach((r: any, i: number) => {
      const symbol = String(r?.symbol ?? '').trim().toUpperCase();
      if (!symbols.has(symbol)) return void rejected.push({ line: i + 1, reason: `société inconnue (${symbol || 'vide'})` });
      const parsed = def.parse(r, symbol);
      if ('error' in parsed) return void rejected.push({ line: i + 1, reason: parsed.error });
      if (!bySymbol.has(symbol)) bySymbol.set(symbol, []);
      bySymbol.get(symbol)!.push(parsed.ok);
    });

    const Entity = sr.entities[def.entity];
    let created = 0;
    let skipped = 0;
    for (const [symbol, list] of bySymbol) {
      // Une seule ligne par clé dans l'envoi, puis écartement des clés déjà en base
      const unique = new Map<unknown, Record<string, unknown>>();
      for (const row of list) unique.set(row[def.keyField], row);
      skipped += list.length - unique.size;
      const existing = await Entity.filter(
        { symbol, [def.keyField]: { $in: [...unique.keys()] } },
        { limit: 5000, fields: [def.keyField] }
      );
      const have = new Set(existing.items.map((e: any) => e[def.keyField]));
      const fresh = [...unique.values()].filter((r) => !have.has(r[def.keyField]));
      skipped += unique.size - fresh.length;
      if (fresh.length) {
        await Entity.bulkCreate(fresh);
        created += fresh.length;
      }
    }

    return Response.json({ created, skipped, rejected: rejected.slice(0, 20), rejected_count: rejected.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
