import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { currentUser, unauthenticated } from '../../shared/guard.ts';

/**
 * Indices principaux de la BRVM, lus sur la page publique https://www.brvm.org/fr/indices
 * (BRVM-COMPOSITE, BRVM-30, BRVM-PRESTIGE, BRVM-PRINCIPAL). Aucune écriture en base.
 * Réponse mise en cache 60 s côté serveur : une seule interrogation de la BRVM par minute.
 */
const INDICES_URL = 'https://www.brvm.org/fr/indices';
const CACHE_MS = 60_000;

// Nom normalisé (majuscules, sans espaces ni tirets) -> code interne
const WANTED: Record<string, string> = {
  BRVMCOMPOSITE: 'COMPOSITE',
  BRVM30: 'BRVM30',
  BRVMPRESTIGE: 'PRESTIGE',
  BRVMPRINCIPAL: 'PRINCIPAL',
};

const cellText = (s: string) =>
  s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const toNumber = (s: string): number | null => {
  const n = Number.parseFloat(String(s).replace(/[^0-9,.-]/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

let cache: { at: number; body: unknown } | null = null;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await currentUser(base44);
    if (!user) return unauthenticated();

    if (cache && Date.now() - cache.at < CACHE_MS) return Response.json(cache.body);

    const res = await fetch(INDICES_URL, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BOACapitalConnect/1.0)' },
      signal: AbortSignal.timeout(15000),
    }).catch(() => null);
    if (!res?.ok) return Response.json({ error: 'BRVM injoignable' }, { status: 502 });
    const html = await res.text();

    const found = new Map<string, Record<string, unknown>>();
    for (const row of html.split('<tr')) {
      if (!row.includes('<td')) continue;
      const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => cellText(m[1]));
      if (cells.length < 4) continue;
      const code = WANTED[cells[0].toUpperCase().replace(/[\s\-–—]+/g, '')];
      if (!code || found.has(code)) continue;
      const previous = toNumber(cells[1]);
      const value = toNumber(cells[2]);
      if (value == null || value <= 0) continue;
      found.set(code, {
        code,
        label: cells[0].replace(/\s*[-–—]\s*/g, ' ').trim(),
        value,
        previous,
        change_pct: toNumber(cells[3]),
        ytd_pct: cells.length > 4 ? toNumber(cells[4]) : null,
      });
    }
    if (found.size === 0) return Response.json({ error: 'Indices introuvables' }, { status: 502 });

    const match = html.match(/Derni[eè]re mise [aà] jour\s*:\s*([^<]+)/i);
    const body = {
      indices: [...found.values()],
      updatedLabel: match ? match[1].trim() : null,
      fetchedAt: new Date().toISOString(),
    };
    cache = { at: Date.now(), body };
    return Response.json(body);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
