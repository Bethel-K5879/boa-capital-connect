import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * Synchronise les cours des actions avec la page publique de la BRVM
 * (https://www.brvm.org/fr/cours-actions/0 — cotation différée de 15 minutes).
 * Met à jour : dernier cours, clôture précédente, volume, plus haut / plus bas observés.
 */
const BRVM_URL = 'https://www.brvm.org/fr/cours-actions/0';
const MIN_INTERVAL_MS = 60_000;

const cellText = (s: string) =>
  s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const toNumber = (s: string) => {
  const cleaned = String(s).replace(/[^0-9,.-]/g, '').replace(',', '.');
  const n = Number.parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
};

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { items: securities } = await base44.asServiceRole.entities.Security.filter(
      { is_active: true },
      { limit: 200 }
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

    const res = await fetch(BRVM_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BOACapitalConnect/1.0)' },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return Response.json({ error: `BRVM ${res.status}` }, { status: 502 });
    const html = await res.text();

    const sessionMatch = html.match(/Derni[eè]re mise [aà] jour\s*:\s*([^<]+)/i);
    const sessionLabel = sessionMatch ? sessionMatch[1].trim() : null;

    const quotes = new Map<string, Record<string, unknown>>();
    for (const row of html.split('<tr')) {
      if (!row.includes('<td')) continue;
      const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => cellText(m[1]));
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
        quotes_updated_at: new Date().toISOString(),
      });
    }

    const updates = securities
      .filter((s) => quotes.has(s.symbol))
      .map((s) => ({ id: s.id, ...quotes.get(s.symbol) }));
    if (updates.length) await base44.asServiceRole.entities.Security.bulkUpdate(updates);

    return Response.json({ synced: updates.length, sessionLabel, updatedAt: new Date().toISOString() });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}