import { createClientFromRequest } from 'npm:@base44/sdk@0.8.56';
import { Stagehand } from 'npm:@browserbasehq/stagehand@3.7.3';
import { currentUser, unauthenticated, isAdmin } from '../../shared/guard.ts';

/**
 * Calendrier des émissions du marché primaire UMOA (obligations OAT et bons du Trésor BAT).
 * Source unique : l'API publique d'umoatitres.org (WordPress REST).
 * Le site est protégé par Cloudflare : la lecture passe par un navigateur réel,
 * sans aucune extraction IA — le JSON est lu tel quel dans la page.
 * Une émission simultanée (BAT + OAT) donne deux enregistrements distincts.
 */
const API = 'https://umoatitres.org/wp-json/wp/v2';
const FIELDS = 'id,slug,link,title,acf';
const PER_PAGE = 100;
const MAX_PAGES = 8;
const MIN_INTERVAL_MS = 10 * 60 * 1000;
const BACK_MONTHS = 12;
const AHEAD_MONTHS = 18;
const CHUNK = 500;

const pct = (n: number) => `${n.toFixed(2).replace('.', ',')} %`;

/** Lignes publiées pour un type d'instrument (OAT ou BAT). */
function summarize(lines: any[], instrument: 'OAT' | 'BAT'): { summary: string; isin: string } {
  const parts: string[] = [];
  let isin = '';
  for (const l of lines) {
    if (String(l?.instrument || '').toUpperCase() !== instrument) continue;
    const bits: string[] = [];
    const months = Number(l?.duree);
    if (Number.isFinite(months) && months > 0) bits.push(`${months} mois`);
    const rate = Number(l?.valeur_du_taux_dinteret);
    if (Number.isFinite(rate) && rate > 0) bits.push(pct(rate));
    parts.push(bits.length ? `${instrument} ${bits.join(' · ')}` : instrument);
    if (!isin) isin = String(l?.code_isin || '');
  }
  return { summary: parts.join(' — '), isin };
}

/** Une émission UMOA-Titres → un enregistrement par type d'instrument publié. */
function normalize(raw: any, terms: any): Record<string, any>[] {
  const acf = raw?.acf || {};
  const title = raw?.title?.rendered || '';

  // Calendrier des émissions : les opérations de rachat n'y ont pas leur place
  if (/rachat/i.test(title)) return [];

  // « Date de l'opération » = référence ; « Date de valeur » = date de règlement
  const toIso = (v: any) => {
    const s = String(v || '');
    return /^\d{8}$/.test(s) ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}` : '';
  };
  const operation_date = toIso(acf.reference) || toIso(acf.date);
  if (!operation_date) return [];

  const country = terms.pays[acf.pays] || '';
  if (!country) return [];

  const statut = terms.statut[acf.statut] || '';
  const hasResults = Array.isArray(acf.resultats) && acf.resultats.length > 0;
  let status = 'PLANIFIEE';
  if (/annul/i.test(statut)) status = 'ANNULEE';
  else if (/report/i.test(statut)) status = 'REPORTEE';
  else if (hasResults) status = 'REALISEE';

  const amount = Number(acf.montant);
  const base = {
    ut_id: String(raw.id),
    country,
    nature: terms.nature[acf.nature_de_lemission] || '',
    operation_date,
    value_date: toIso(acf.date),
    amount_millions: Number.isFinite(amount) ? Math.round(amount) : 0,
    status,
    source_url: raw.link || '',
    synced_at: new Date().toISOString(),
  };
  const bon = { ...base, ut_id: `${raw.id}-BAT` };

  const lines = Array.isArray(acf.instruments_es) ? acf.instruments_es : [];
  const records: Record<string, any>[] = [];

  if (lines.length) {
    const oat = summarize(lines, 'OAT');
    const bat = summarize(lines, 'BAT');
    if (oat.summary) {
      records.push({ ...base, instrument_type: 'OBLIGATION', instruments_summary: oat.summary, isin: oat.isin });
    }
    if (bat.summary) {
      records.push({ ...bon, instrument_type: 'BON', instruments_summary: bat.summary, isin: bat.isin });
    }
    return records;
  }

  // Émission unique : caractéristiques portées à plat par UMOA-Titres
  const flat = String(acf.caracteristiques || '').toUpperCase();
  const bits: string[] = [];
  const months = Number(acf.duree);
  if (Number.isFinite(months) && months > 0) bits.push(`${months} mois`);
  const rate = Number(acf.taux_dinteret_valeur);
  if (Number.isFinite(rate) && rate > 0) bits.push(pct(rate));
  const isin = String(acf.code_isin || '');
  const detail = (kind: string) => (bits.length ? `${kind} ${bits.join(' · ')}` : kind);

  if (flat === 'BAT') {
    return [{ ...bon, instrument_type: 'BON', instruments_summary: detail('BAT'), isin }];
  }
  if (flat === 'OAT') {
    return [{ ...base, instrument_type: 'OBLIGATION', instruments_summary: detail('OAT'), isin }];
  }

  // Aucun détail encore publié : classement d'après l'intitulé de l'opération
  const mentionsBons = /bons?\s+du\s+tr[ée]sor/i.test(title);
  const mentionsOat = /obligations?/i.test(title);
  if (mentionsBons) {
    records.push({ ...bon, instrument_type: 'BON', instruments_summary: '', isin: '' });
  }
  if (mentionsOat || !mentionsBons) {
    records.push({ ...base, instrument_type: 'OBLIGATION', instruments_summary: '', isin: '' });
  }
  return records;
}

async function listAllIssues(base44: any) {
  const all: any[] = [];
  let cursor: string | undefined;
  for (let i = 0; i < 10; i += 1) {
    const page = await base44.asServiceRole.entities.BondIssue.list({
      sort: 'operation_date',
      limit: 500,
      ...(cursor ? { cursor } : {}),
    });
    all.push(...(page?.items || []));
    if (!page?.has_more || !page?.next_cursor) break;
    cursor = page.next_cursor;
  }
  return all;
}

export default async function (req: Request): Promise<Response> {
  const base44 = createClientFromRequest(req);
  const user = await currentUser(base44);
  if (!user) return unauthenticated();

  const body = await req.json().catch(() => ({}));
  // Actualisation immédiate réservée aux administrateurs : les autres utilisateurs
  // restent soumis à la limite de 10 minutes (navigateur automatisé + crédits IA).
  const force = body?.force === true && isAdmin(user);

  const existing = await listAllIssues(base44);
  const latest = existing.reduce(
    (acc, r) => Math.max(acc, r.synced_at ? Date.parse(r.synced_at) : 0),
    0
  );
  if (!force && latest && Date.now() - latest < MIN_INTERVAL_MS) {
    return Response.json({ skipped: true, total: existing.length, updatedAt: new Date(latest).toISOString() });
  }

  const session = await base44.asServiceRole.browser.getSession();
  let stagehand: any;
  try {
    const { baseURL, token, headers } = base44.asServiceRole.aiGateway.connection();
    stagehand = new Stagehand({
      env: 'LOCAL',
      localBrowserLaunchOptions: { cdpUrl: session.connectionUrl },
      model: {
        modelName: 'openai/gpt_6_luna',
        apiKey: token,
        baseURL,
        headers,
        openaiEndpointFormat: 'chat',
      },
      disablePino: true,
    });
    await stagehand.init();
    const page = stagehand.context.pages()[0];

    const readJson = async (url: string) => {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      for (let i = 0; i < 12; i += 1) {
        const text = await page.evaluate(() => document.body?.innerText || '');
        const trimmed = String(text || '').trim();
        if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
          try {
            return JSON.parse(trimmed);
          } catch {
            /* page pas encore stabilisée */
          }
        }
        await new Promise((r) => setTimeout(r, 1000));
      }
      throw new Error('UMOA-Titres inaccessible (protection Cloudflare)');
    };

    const paysList = await readJson(`${API}/pays?per_page=100&_fields=id,name`);
    const natureList = await readJson(`${API}/nature?per_page=100&_fields=id,name`);
    const statutList = await readJson(`${API}/statut?per_page=100&_fields=id,name`);

    const toMap = (list: any[]) => {
      const map: Record<string, string> = {};
      for (const t of Array.isArray(list) ? list : []) map[String(t.id)] = String(t.name || '');
      return map;
    };
    const terms = { pays: toMap(paysList), nature: toMap(natureList), statut: toMap(statutList) };

    const now = new Date();
    const cutoff = new Date(now.getFullYear(), now.getMonth() - BACK_MONTHS, 1);
    const horizon = new Date(now.getFullYear(), now.getMonth() + AHEAD_MONTHS, 1);

    const records: Record<string, any>[] = [];
    let skipped = 0;
    let reachedOld = false;

    for (let p = 1; p <= MAX_PAGES && !reachedOld; p += 1) {
      const batch = await readJson(`${API}/emission?per_page=${PER_PAGE}&page=${p}&_fields=${FIELDS}`);
      if (!Array.isArray(batch) || batch.length === 0) break;

      for (const raw of batch) {
        const postDate = raw?.date ? new Date(raw.date) : null;
        if (postDate && postDate < cutoff) reachedOld = true;

        const normalized = normalize(raw, terms);
        if (!normalized.length) {
          skipped += 1;
          continue;
        }
        const d = new Date(`${normalized[0].operation_date}T00:00:00`);
        if (d < cutoff || d > horizon) {
          skipped += 1;
          continue;
        }
        records.push(...normalized);
      }

      if (batch.length < PER_PAGE) break;
    }

    if (!records.length) {
      return Response.json(
        { error: 'Aucune émission reçue d’UMOA-Titres', created: 0, updated: 0 },
        { status: 502 }
      );
    }

    const byUt = new Map(existing.map((r) => [String(r.ut_id), r]));
    const toCreate: Record<string, any>[] = [];
    const toUpdate: Record<string, any>[] = [];
    const fields = [
      'instrument_type',
      'country',
      'nature',
      'operation_date',
      'value_date',
      'amount_millions',
      'status',
      'instruments_summary',
      'isin',
      'source_url',
    ];

    for (const rec of records) {
      const found = byUt.get(rec.ut_id);
      if (!found) {
        toCreate.push(rec);
        continue;
      }
      if (fields.some((k) => found[k] !== rec[k])) toUpdate.push({ id: found.id, ...rec });
    }

    for (let i = 0; i < toCreate.length; i += CHUNK) {
      await base44.asServiceRole.entities.BondIssue.bulkCreate(toCreate.slice(i, i + CHUNK));
    }
    for (let i = 0; i < toUpdate.length; i += CHUNK) {
      await base44.asServiceRole.entities.BondIssue.bulkUpdate(toUpdate.slice(i, i + CHUNK));
    }

    return Response.json({
      source: 'umoatitres.org',
      received: records.length,
      bonds: records.filter((r) => r.instrument_type === 'BON').length,
      created: toCreate.length,
      updated: toUpdate.length,
      skipped,
      updatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Synchronisation impossible' }, { status: 500 });
  } finally {
    await stagehand?.close().catch(() => {});
    await session.end().catch(() => {});
  }
}