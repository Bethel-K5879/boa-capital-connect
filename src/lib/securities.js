import { base44 } from '@/api/base44Client';

/**
 * Cotations SGI (BRVM) — chargement partagé avec cache mémoire (60 s).
 * Les pages Marchés et la fiche titre réutilisent la même liste :
 * naviguer entre les deux ne déclenche plus de requête réseau.
 */

const SEED_SECURITIES = [
  { symbol: "ETITC_EX", name: "Établissement Titre Commerce [EXEMPLE]", sector: "Commerce", last_price: 12500, previous_close: 12200, day_high: 12700, day_low: 12100, volume: 45000 },
  { symbol: "SBBC_EX", name: "Société Banque Commerce [EXEMPLE]", sector: "Banque", last_price: 8900, previous_close: 9100, day_high: 9150, day_low: 8800, volume: 120000 },
  { symbol: "CIEC_EX", name: "Compagnie Énergie Cotée [EXEMPLE]", sector: "Énergie", last_price: 3400, previous_close: 3350, day_high: 3450, day_low: 3320, volume: 78000 },
  { symbol: "AGRO_EX", name: "Groupe Agro-industriel [EXEMPLE]", sector: "Agro-industrie", last_price: 6700, previous_close: 6700, day_high: 6750, day_low: 6650, volume: 23000 },
  { symbol: "TELCO_EX", name: "Télécommunications Cotées [EXEMPLE]", sector: "Télécoms", last_price: 15600, previous_close: 14800, day_high: 15800, day_low: 14700, volume: 95000 },
  { symbol: "IMMO_EX", name: "Foncière Immobilière [EXEMPLE]", sector: "Immobilier", last_price: 22000, previous_close: 22100, day_high: 22300, day_low: 21900, volume: 12000 },
  { symbol: "TRANS_EX", name: "Transport & Logistique [EXEMPLE]", sector: "Transport", last_price: 5400, previous_close: 5300, day_high: 5450, day_low: 5280, volume: 34000 },
  { symbol: "PHARMA_EX", name: "Industrie Pharmaceutique [EXEMPLE]", sector: "Santé", last_price: 18900, previous_close: 18600, day_high: 19000, day_low: 18500, volume: 18000 },
];

const CACHE_TTL_MS = 60_000;
let cache = null;
let cachedAt = 0;
let inflight = null;

async function fetchSecurities() {
  const { items } = await base44.entities.Security.filter({ is_active: true }, { sort: "symbol", limit: 100 });
  if (items.length > 0) return items;
  const created = await base44.entities.Security.bulkCreate(SEED_SECURITIES);
  return Array.isArray(created) && created.length > 0 ? created : SEED_SECURITIES;
}

/** Charge la liste des titres (cache 60 s, requête dédupliquée entre pages). */
export async function loadSecurities({ force = false } = {}) {
  if (!force && cache && Date.now() - cachedAt < CACHE_TTL_MS) return cache;
  if (!inflight) {
    inflight = fetchSecurities()
      .then((list) => {
        cache = list;
        cachedAt = Date.now();
        return list;
      })
      .finally(() => { inflight = null; });
  }
  return inflight;
}

/** Retrouve un titre par son symbole, sans requête quand le cache est chaud. */
export async function loadSecurityBySymbol(symbol, { force = false } = {}) {
  const list = await loadSecurities({ force });
  const found = list.find((s) => s.symbol === symbol);
  if (found) return found;
  const { items } = await base44.entities.Security.filter({ symbol }, { limit: 1 });
  return items[0] || null;
}

/** À appeler après création/modification d'un titre (côté admin). */
export function invalidateSecuritiesCache() {
  cache = null;
  cachedAt = 0;
}