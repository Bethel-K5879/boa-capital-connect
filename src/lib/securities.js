import { base44 } from '@/api/base44Client';

/**
 * Cotations SGI (BRVM) — chargement partagé avec cache mémoire (60 s).
 * Les pages Marchés et la fiche titre réutilisent la même liste :
 * naviguer entre les deux ne déclenche plus de requête réseau.
 */

/** 48 sociétés cotées au compartiment actions de la BRVM (situation oct. 2026). */
const BRVM_LISTED = [
  ["ABJC", "Servair Abidjan", "Côte d'Ivoire", "Consommation discrétionnaire", 2900],
  ["BBGC", "Bridge Bank Group CI", "Côte d'Ivoire", "Services financiers", 4100],
  ["BICB", "BIIC Bénin", "Bénin", "Services financiers", 2600],
  ["BICC", "BICI Côte d'Ivoire", "Côte d'Ivoire", "Services financiers", 6400],
  ["BNBC", "Bernabé CI", "Côte d'Ivoire", "Consommation discrétionnaire", 950],
  ["BOAB", "Bank of Africa Bénin", "Bénin", "Services financiers", 5000],
  ["BOABF", "Bank of Africa Burkina Faso", "Burkina Faso", "Services financiers", 3400],
  ["BOAC", "Bank of Africa Côte d'Ivoire", "Côte d'Ivoire", "Services financiers", 3900],
  ["BOAM", "Bank of Africa Mali", "Mali", "Services financiers", 3100],
  ["BOAN", "Bank of Africa Niger", "Niger", "Services financiers", 800],
  ["BOAS", "Bank of Africa Sénégal", "Sénégal", "Services financiers", 2900],
  ["CABC", "Sicable CI", "Côte d'Ivoire", "Industriels", 1200],
  ["CBIBF", "Coris Bank International", "Burkina Faso", "Services financiers", 9500],
  ["CFAC", "CFAO Motors CI", "Côte d'Ivoire", "Consommation discrétionnaire", 1000],
  ["CIEC", "CIE Côte d'Ivoire", "Côte d'Ivoire", "Services publics", 2800],
  ["ECOC", "Ecobank Côte d'Ivoire", "Côte d'Ivoire", "Services financiers", 6800],
  ["ETIT", "Ecobank Transnational Inc.", "Togo", "Services financiers", 22],
  ["FTSC", "Filtisac CI", "Côte d'Ivoire", "Industriels", 1500],
  ["LNBB", "Loterie Nationale du Bénin", "Bénin", "Consommation discrétionnaire", 4300],
  ["NEIC", "NEI-CEDA CI", "Côte d'Ivoire", "Consommation discrétionnaire", 550],
  ["NSBC", "NSIA Banque CI", "Côte d'Ivoire", "Services financiers", 8200],
  ["NTLC", "Nestlé Côte d'Ivoire", "Côte d'Ivoire", "Consommation de base", 5800],
  ["ONTBF", "Onatel", "Burkina Faso", "Télécommunications", 3200],
  ["ORAC", "Orange Côte d'Ivoire", "Côte d'Ivoire", "Télécommunications", 14500],
  ["ORGT", "Oragroup", "Togo", "Services financiers", 2400],
  ["PALC", "Palm Côte d'Ivoire", "Côte d'Ivoire", "Consommation de base", 7900],
  ["PRSC", "Tractafric Motors CI", "Côte d'Ivoire", "Consommation discrétionnaire", 2600],
  ["SAFC", "Safca", "Côte d'Ivoire", "Services financiers", 900],
  ["SCRC", "Sucrivoire", "Côte d'Ivoire", "Consommation de base", 520],
  ["SDCC", "SODE Côte d'Ivoire", "Côte d'Ivoire", "Services publics", 2600],
  ["SDSC", "Africa Global Logistics CI", "Côte d'Ivoire", "Industriels", 1700],
  ["SEMC", "Eviosys Packaging Siem CI", "Côte d'Ivoire", "Industriels", 1000],
  ["SGBC", "Société Générale CI", "Côte d'Ivoire", "Services financiers", 15500],
  ["SHEC", "Vivo Energy CI", "Côte d'Ivoire", "Énergie", 2500],
  ["SIBC", "Société Ivoirienne de Banque", "Côte d'Ivoire", "Services financiers", 5100],
  ["SICC", "Sicor", "Côte d'Ivoire", "Consommation de base", 2800],
  ["SIVC", "Erium Côte d'Ivoire", "Côte d'Ivoire", "Industriels", 480],
  ["SLBC", "Solibra", "Côte d'Ivoire", "Consommation de base", 2100],
  ["SMBC", "SMB Côte d'Ivoire", "Côte d'Ivoire", "Énergie", 3000],
  ["SNTS", "Sonatel", "Sénégal", "Télécommunications", 24500],
  ["SOGC", "SOGB", "Côte d'Ivoire", "Consommation de base", 5200],
  ["SPHC", "SAPH", "Côte d'Ivoire", "Consommation de base", 4400],
  ["STAC", "Setao", "Côte d'Ivoire", "Industriels", 1400],
  ["STBC", "Sitab", "Côte d'Ivoire", "Consommation de base", 1000],
  ["TTLC", "TotalEnergies Marketing CI", "Côte d'Ivoire", "Énergie", 2400],
  ["TTLS", "TotalEnergies Marketing Sénégal", "Sénégal", "Énergie", 3100],
  ["UNLC", "Unilever Côte d'Ivoire", "Côte d'Ivoire", "Consommation de base", 7200],
  ["UNXC", "Uniwax", "Côte d'Ivoire", "Consommation discrétionnaire", 450],
];

const SEED_SECURITIES = BRVM_LISTED.map(([symbol, name, country, sector, price], i) => {
  const drift = ((i * 37) % 11 - 5) / 100;
  return {
    symbol, name, country, sector,
    market: "BRVM",
    last_price: price,
    previous_close: Math.max(5, Math.round(price / (1 + drift))),
    day_high: Math.round(price * 1.02),
    day_low: Math.round(price * 0.98),
    volume: 500 + ((i * 7919) % 40) * 500,
    is_active: true,
  };
});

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