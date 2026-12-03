import { base44 } from '@/api/base44Client';

/**
 * Cotations SGI (BRVM) — chargement partagé avec cache mémoire (60 s).
 * Les pages Marchés et la fiche titre réutilisent la même liste :
 * naviguer entre les deux ne déclenche plus de requête réseau.
 */

/**
 * 48 sociétés cotées au compartiment actions de la BRVM.
 * Cours relevés sur brvm.org — séance du jeudi 3 décembre 2026, 11h45 (différé 15 min).
 * [symbole, raison sociale, pays, secteur, cours, cours veille, ouverture, volume]
 */
const BRVM_LISTED = [
  ["ABJC", "Servair Abidjan", "Côte d'Ivoire", "Consommation discrétionnaire", 2590, 2550, 2585, 268],
  ["BBGC", "Bridge Bank Group CI", "Côte d'Ivoire", "Services financiers", 8425, 8450, 8450, 5809],
  ["BICB", "BIIC Bénin", "Bénin", "Services financiers", 7750, 7750, 7400, 1009],
  ["BICC", "BICI Côte d'Ivoire", "Côte d'Ivoire", "Services financiers", 30975, 30975, 30970, 305],
  ["BNBC", "Bernabé CI", "Côte d'Ivoire", "Consommation discrétionnaire", 1895, 1895, 1895, 161],
  ["BOAB", "Bank of Africa Bénin", "Bénin", "Services financiers", 8400, 8255, 8300, 625],
  ["BOABF", "Bank of Africa Burkina Faso", "Burkina Faso", "Services financiers", 7600, 7595, 7595, 193],
  ["BOAC", "Bank of Africa Côte d'Ivoire", "Côte d'Ivoire", "Services financiers", 11600, 11395, 11395, 1724],
  ["BOAM", "Bank of Africa Mali", "Mali", "Services financiers", 5620, 5700, 5700, 575],
  ["BOAN", "Bank of Africa Niger", "Niger", "Services financiers", 4250, 4250, 4450, 217],
  ["BOAS", "Bank of Africa Sénégal", "Sénégal", "Services financiers", 8000, 8050, 7760, 339],
  ["CABC", "Sicable CI", "Côte d'Ivoire", "Industriels", 2600, 2600, 2685, 151],
  ["CBIBF", "Coris Bank International", "Burkina Faso", "Services financiers", 31600, 31000, 32050, 1004],
  ["CFAC", "CFAO Motors CI", "Côte d'Ivoire", "Consommation discrétionnaire", 1180, 1180, 1150, 1513],
  ["CIEC", "CIE Côte d'Ivoire", "Côte d'Ivoire", "Services publics", 4500, 4495, 4595, 2195],
  ["ECOC", "Ecobank Côte d'Ivoire", "Côte d'Ivoire", "Services financiers", 13700, 13700, 13700, 3183],
  ["ETIT", "Ecobank Transnational Inc.", "Togo", "Services financiers", 50, 50, 50, 972696],
  ["FTSC", "Filtisac CI", "Côte d'Ivoire", "Industriels", 1440, 1430, 1450, 877],
  ["LNBB", "Loterie Nationale du Bénin", "Bénin", "Consommation discrétionnaire", 3840, 3840, 3840, 415],
  ["NEIC", "NEI-CEDA CI", "Côte d'Ivoire", "Consommation discrétionnaire", 1700, 1700, 1700, 497],
  ["NSBC", "NSIA Banque CI", "Côte d'Ivoire", "Services financiers", 16525, 16495, 16500, 693],
  ["NTLC", "Nestlé Côte d'Ivoire", "Côte d'Ivoire", "Consommation de base", 12950, 12700, 12800, 305],
  ["ONTBF", "Onatel", "Burkina Faso", "Télécommunications", 2895, 2895, 2895, 1321],
  ["ORAC", "Orange Côte d'Ivoire", "Côte d'Ivoire", "Télécommunications", 19350, 19350, 18950, 1381],
  ["ORGT", "Oragroup", "Togo", "Services financiers", 2390, 2390, 2480, 1108],
  ["PALC", "Palm Côte d'Ivoire", "Côte d'Ivoire", "Consommation de base", 7600, 7600, 7445, 606],
  ["PRSC", "Tractafric Motors CI", "Côte d'Ivoire", "Consommation discrétionnaire", 3700, 3700, 3700, 12],
  ["SAFC", "Safca", "Côte d'Ivoire", "Services financiers", 3670, 3630, 3635, 3176],
  ["SCRC", "Sucrivoire", "Côte d'Ivoire", "Consommation de base", 1400, 1400, 1445, 9293],
  ["SDCC", "SODE Côte d'Ivoire", "Côte d'Ivoire", "Services publics", 11000, 11010, 10245, 515],
  ["SDSC", "Africa Global Logistics CI", "Côte d'Ivoire", "Industriels", 2500, 2500, 2550, 319],
  ["SEMC", "Eviosys Packaging Siem CI", "Côte d'Ivoire", "Industriels", 1495, 1495, 0, 0],
  ["SGBC", "Société Générale CI", "Côte d'Ivoire", "Services financiers", 37345, 36690, 36950, 3986],
  ["SHEC", "Vivo Energy CI", "Côte d'Ivoire", "Énergie", 1925, 1945, 1900, 500],
  ["SIBC", "Société Ivoirienne de Banque", "Côte d'Ivoire", "Services financiers", 7500, 7490, 7500, 6010],
  ["SICC", "Sicor", "Côte d'Ivoire", "Consommation de base", 8400, 8400, 0, 0],
  ["SIVC", "Erium Côte d'Ivoire", "Côte d'Ivoire", "Industriels", 1385, 1365, 1365, 1478],
  ["SLBC", "Solibra", "Côte d'Ivoire", "Consommation de base", 38600, 39000, 39000, 219],
  ["SMBC", "SMB Côte d'Ivoire", "Côte d'Ivoire", "Énergie", 17495, 17495, 17000, 374],
  ["SNTS", "Sonatel", "Sénégal", "Télécommunications", 4095, 4090, 4020, 40787],
  ["SOGC", "SOGB", "Côte d'Ivoire", "Consommation de base", 7250, 7155, 7155, 438],
  ["SPHC", "SAPH", "Côte d'Ivoire", "Consommation de base", 7650, 7650, 7650, 575],
  ["STAC", "Setao", "Côte d'Ivoire", "Industriels", 2165, 2165, 2315, 163],
  ["STBC", "Sitab", "Côte d'Ivoire", "Consommation de base", 20200, 20200, 21000, 347],
  ["TTLC", "TotalEnergies Marketing CI", "Côte d'Ivoire", "Énergie", 2900, 2950, 2955, 660],
  ["TTLS", "TotalEnergies Marketing Sénégal", "Sénégal", "Énergie", 3545, 3550, 3550, 2607],
  ["UNLC", "Unilever Côte d'Ivoire", "Côte d'Ivoire", "Consommation de base", 38850, 38850, 38850, 2],
  ["UNXC", "Uniwax", "Côte d'Ivoire", "Consommation discrétionnaire", 1850, 1830, 1830, 567],
];

const SEED_SECURITIES = BRVM_LISTED.map(([symbol, name, country, sector, price, prev, open, volume]) => {
  const previousClose = prev > 0 ? prev : price;
  const points = [price, previousClose, open].filter((p) => p > 0);
  return {
    symbol, name, country, sector,
    market: "BRVM",
    last_price: price,
    previous_close: previousClose,
    day_high: Math.max(...points),
    day_low: Math.min(...points),
    volume,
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