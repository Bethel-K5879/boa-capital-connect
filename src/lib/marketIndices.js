import { base44 } from '@/api/base44Client';

/**
 * Les quatre indices BRVM affichés en tête du marché des actions, dans cet ordre.
 * `hint` indique à l'investisseur la zone du marché que représente chaque indice.
 */
export const INDEX_DEFS = [
  { code: "COMPOSITE", label: "BRVM Composite", hint: "Toutes les sociétés cotées" },
  { code: "BRVM30", label: "BRVM 30", hint: "Les 30 valeurs les plus échangées" },
  { code: "PRESTIGE", label: "BRVM Prestige", hint: "Les valeurs phares du marché" },
  { code: "PRINCIPAL", label: "BRVM Principal", hint: "Compartiment principal" },
];

/**
 * Valeurs de référence (fermeture du vendredi 11 décembre 2026, brvm.org),
 * affichées tant que la BRVM n'a pas répondu ou si elle est injoignable.
 */
const REFERENCE = {
  COMPOSITE: { value: 483.06, previous: 483.73, change_pct: -0.14, ytd_pct: 1.70 },
  BRVM30: { value: 234.31, previous: 234.97, change_pct: -0.28, ytd_pct: 1.97 },
  PRESTIGE: { value: 180.47, previous: 181.31, change_pct: -0.46, ytd_pct: 1.47 },
  PRINCIPAL: { value: 335.51, previous: 333.68, change_pct: 0.55, ytd_pct: 0.78 },
};
export const REFERENCE_LABEL = "Clôture du 11 déc. 2026";

const CACHE_TTL_MS = 5 * 60 * 1000;
let cache = null;

/** Indices à jour (cache 5 min). Rejette si la BRVM est injoignable : l'appelant garde la référence. */
export async function loadIndices() {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.data;
  const res = await base44.functions.invoke('getMarketIndices', {});
  const byCode = Object.fromEntries((res.data?.indices || []).map((i) => [i.code, i]));
  const data = { byCode, updatedLabel: res.data?.updatedLabel || null };
  cache = { at: Date.now(), data };
  return data;
}

export function referenceIndices() {
  return { byCode: REFERENCE, updatedLabel: REFERENCE_LABEL, isReference: true };
}
