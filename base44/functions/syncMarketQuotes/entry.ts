import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * Synchronise les cotations BRVM depuis les pages publiques (différé 15 minutes) :
 * - actions  : https://www.brvm.org/fr/cours-actions/0
 * - obligations : https://www.brvm.org/fr/cours-obligations/0
 * Les obligations manquantes en base sont créées à la première synchronisation.
 */
const ACTIONS_URL = 'https://www.brvm.org/fr/cours-actions/0';
const BONDS_URL = 'https://www.brvm.org/fr/cours-obligations/0';
const MIN_INTERVAL_MS = 60_000;
const BOND_CODE = /^[A-Z0-9]{2,8}\.O\d{1,2}$/;

const cellText = (s: string) =>
  s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const toNumber = (s: string) => {
  const cleaned = String(s).replace(/[^0-9,.-]/g, '').replace(',', '.');
  const n = Number.parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
};

/** Toutes les lignes de tableau d'une page, cellules déjà nettoyées. */
function tableRows(html: string): string[][] {
  const rows: string[][] = [];
  for (const row of html.split('<tr')) {
    if (!row.includes('<td')) continue;
    const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => cellText(m[1]));
    if (cells.length) rows.push(cells);
  }
  return rows;
}

async function fetchPage(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BOACapitalConnect/1.0)' },
      signal: AbortSignal.timeout(15000),
    });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { items: securities } = await base44.asServiceRole.entities.Security.filter(
      { is_active: true },
      { limit: 500 }
    );
    if (!securities.length) return Response.json({ synced: 0, sessionLabel: null });

    // Anti-rafale : une seule interrogation de la BRVM par minute, tous utilisateurs confondus
    const latest = securities.reduce(
      (acc, s) => Math.max(acc, s.quotes_updated_at ? Date.parse(s.quotes_updated_at) : 0),
      0
    );
    if (latest && Date.now() - latest < MIN_INTERVAL_MS) {
      return Response.json({ synced: 0, skipped: true, updatedAt: new Date(latest).toISOString() });
    }

    const [actionsHtml, bondsHtml] = await Promise.all([fetchPage(ACTIONS_URL), fetchPage(BONDS_URL)]);
    if (!actionsHtml && !bondsHtml) return Response.json({ error: 'BRVM injoignable' }, { status: 502 });

    const now = new Date().toISOString();
    const updates: Record<string, unknown>[] = [];

    // --- Marché des actions ---
    if (actionsHtml) {
      const sessionMatch = actionsHtml.match(/Derni[eè]re mise [aà] jour\s*:\s*([^<]+)/i);
      const sessionLabel = sessionMatch ? sessionMatch[1].trim() : null;
      const quotes = new Map<string, Record<string, unknown>>();

      for (const cells of tableRows(actionsHtml)) {
        if (cells.length < 7) continue;
        const symbol = cells[0].toUpperCase();
        if (!/^[A-Z]{2,6}$/.test(symbol)) continue;

        const volume = toNumber(cells[2]);
        const previousClose = toNumber(cells[3]);
        const open = toNumber(cells[4]);
        const last = toNumber(cells[5]);
        if (last <= 0) continue;

        const points = [last, previousClose, open].filter((p) => p > 0);
        quotes.set(symbol, {
          last_price: Math.round(last),
          previous_close: Math.round(previousClose > 0 ? previousClose : last),
          day_high: Math.round(Math.max(...points)),
          day_low: Math.round(Math.min(...points)),
          volume: Math.round(volume),
          quotes_updated_at: now,
        });
      }

      for (const s of securities) {
        if ((s.security_type ?? 'ACTION') !== 'ACTION') continue;
        const quote = quotes.get(s.symbol);
        if (quote) updates.push({ id: s.id, security_type: 'ACTION', ...quote });
      }
    }

    // --- Marché obligataire ---
    const bondsInDb = new Map(
      securities.filter((s) => s.security_type === 'OBLIGATION').map((s) => [s.symbol, s])
    );
    const bondsToCreate: Record<string, unknown>[] = [];

    if (bondsHtml) {
      const seen = new Set<string>();
      for (const cells of tableRows(bondsHtml)) {
        if (cells.length < 6) continue;
        const symbol = cells[0].toUpperCase();
        if (!BOND_CODE.test(symbol) || seen.has(symbol)) continue;
        const price = toNumber(cells[4]);
        if (price <= 0) continue;
        seen.add(symbol);

        const coupon = toNumber(cells[5]);
        const existing = bondsInDb.get(symbol);
        if (existing) {
          updates.push({
            id: existing.id,
            last_price: Math.round(price),
            previous_close: Math.round(price),
            coupon_couru: coupon,
            quotes_updated_at: now,
          });
        } else {
          bondsToCreate.push({
            symbol,
            name: cells[1],
            security_type: 'OBLIGATION',
            market: 'BRVM',
            sector: 'Obligations',
            country: '',
            last_price: Math.round(price),
            previous_close: Math.round(price),
            volume: 0,
            coupon_couru: coupon,
            is_active: true,
            quotes_updated_at: now,
          });
        }
      }
    }

    if (updates.length) await base44.asServiceRole.entities.Security.bulkUpdate(updates);
    if (bondsToCreate.length) await base44.asServiceRole.entities.Security.bulkCreate(bondsToCreate);

    return Response.json({
      synced: updates.length,
      bondsCreated: bondsToCreate.length,
      updatedAt: now,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}