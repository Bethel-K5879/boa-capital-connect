import { base44 } from '@/api/base44Client';

/**
 * Catalogue OPCVM partagé (SGO) — chargé une fois puis mis en cache mémoire.
 * Évite de requêter les fonds à chaque page (catalogue, détail, historique).
 */

export const FUND_TYPE_LABELS = {
  MONETAIRE: "Monétaire",
  OBLIGATAIRE: "Obligataire",
  ACTIONS: "Actions",
  DIVERSIFIE: "Diversifié",
};

export const VL_FREQUENCY_LABELS = {
  QUOTIDIENNE: "Quotidienne",
  HEBDOMADAIRE: "Hebdomadaire",
  MENSUELLE: "Mensuelle",
};

export const SHARE_CLASS_LABELS = {
  CAPITALISATION: "Capitalisation",
  DISTRIBUTION: "Distribution",
};

const SEED_FUNDS = [
  { isin: "BOA-ACTIONS", name: "BOA Actions", fund_type: "ACTIONS", vl: 18500, vl_date: "2026-10-01", srri: 6, horizon_years: 5, share_class: "CAPITALISATION", entry_fee: 1, exit_fee: 0, performance_fee: 0, performance_ytd: 11.4, performance_1y: 9.2, performance_3y: 24.8, aum: 6_500_000_000, management_fee: 0.775, subscription_cutoff: "11:00", settlement_delay_days: 3 },
  { isin: "BOA-BONDS", name: "BOA Bonds", fund_type: "OBLIGATAIRE", vl: 12100, vl_date: "2026-10-01", srri: 3, performance_ytd: 5.6, performance_1y: 6.8, performance_3y: 17.2, aum: 14_000_000_000, management_fee: 1.0, subscription_cutoff: "12:00", settlement_delay_days: 2 },
  { isin: "BOA-HORIZON-1", name: "BOA Horizon 1", fund_type: "MONETAIRE", vl: 10400, vl_date: "2026-10-01", srri: 1, performance_ytd: 3.1, performance_1y: 3.8, performance_3y: 11.5, aum: 20_000_000_000, management_fee: 0.4, subscription_cutoff: "12:00", settlement_delay_days: 1 },
  { isin: "BOA-HORIZON-2", name: "BOA Horizon 2", fund_type: "OBLIGATAIRE", vl: 10900, vl_date: "2026-10-01", srri: 2, performance_ytd: 4.3, performance_1y: 5.4, performance_3y: 14.6, aum: 12_000_000_000, management_fee: 0.7, subscription_cutoff: "12:00", settlement_delay_days: 2 },
  { isin: "BOA-INVESTMENT", name: "BOA Investment", fund_type: "OBLIGATAIRE", vl: 15200, vl_date: "2026-10-01", srri: 2, horizon_years: 3, share_class: "CAPITALISATION", entry_fee: 1, exit_fee: 0, performance_ytd: 6.8, performance_1y: 8.5, performance_3y: 19.4, aum: 10_000_000_000, management_fee: 0.97, subscription_cutoff: "12:00", settlement_delay_days: 2 },
  { isin: "BOA-OBLIGATIONS", name: "BOA Obligations", fund_type: "OBLIGATAIRE", vl: 11500, vl_date: "2026-10-01", srri: 2, horizon_years: 3, share_class: "DISTRIBUTION", entry_fee: 1, exit_fee: 0, performance_fee: 0, performance_ytd: 5.2, performance_1y: 6.5, performance_3y: 16.8, aum: 16_000_000_000, management_fee: 1.129, subscription_cutoff: "12:00", settlement_delay_days: 2 },
  { isin: "BOA-OBLIGATIONS-PLUS", name: "BOA Obligations Plus", fund_type: "OBLIGATAIRE", vl: 12800, vl_date: "2026-10-01", srri: 4, performance_ytd: 6.1, performance_1y: 7.4, performance_3y: 18.9, aum: 9_000_000_000, management_fee: 1.2, subscription_cutoff: "12:00", settlement_delay_days: 2 },
  { isin: "BOA-PATRIMOINE", name: "BOA Patrimoine", fund_type: "DIVERSIFIE", vl: 16800, vl_date: "2026-10-01", srri: 4, performance_ytd: 7.0, performance_1y: 8.8, performance_3y: 21.2, aum: 11_000_000_000, management_fee: 1.5, subscription_cutoff: "12:00", settlement_delay_days: 2 },
  { isin: "BOA-PREMIUM", name: "BOA Premium", fund_type: "DIVERSIFIE", vl: 14300, vl_date: "2026-10-01", srri: 3, performance_ytd: 5.9, performance_1y: 7.1, performance_3y: 18.0, aum: 13_000_000_000, management_fee: 1.3, subscription_cutoff: "12:00", settlement_delay_days: 2 },
  { isin: "BOA-RENDEMENT", name: "BOA Rendement", fund_type: "OBLIGATAIRE", vl: 11900, vl_date: "2026-10-01", srri: 2, horizon_years: 3, share_class: "CAPITALISATION", entry_fee: 1, exit_fee: 0, performance_fee: 0, performance_ytd: 5.4, performance_1y: 6.7, performance_3y: 17.5, aum: 15_000_000_000, management_fee: 1.157, subscription_cutoff: "12:00", settlement_delay_days: 2 },
  { isin: "BOA-RENDEMENT-PLUS", name: "BOA Rendement Plus", fund_type: "OBLIGATAIRE", vl: 13100, vl_date: "2026-10-01", srri: 4, performance_ytd: 6.4, performance_1y: 7.8, performance_3y: 19.6, aum: 8_500_000_000, management_fee: 1.2, subscription_cutoff: "12:00", settlement_delay_days: 2 },
  { isin: "BOA-SECURITE", name: "BOA Sécurité", fund_type: "MONETAIRE", vl: 10250, vl_date: "2026-10-01", srri: 1, performance_ytd: 2.9, performance_1y: 3.6, performance_3y: 10.8, aum: 22_000_000_000, management_fee: 0.3, subscription_cutoff: "13:00", settlement_delay_days: 1 },
  { isin: "EMERGENCE", name: "Emergence", fund_type: "DIVERSIFIE", vl: 17400, vl_date: "2026-10-01", srri: 3, horizon_years: 3, share_class: "DISTRIBUTION", entry_fee: 1, exit_fee: 0, performance_fee: 0, performance_ytd: 9.1, performance_1y: 10.4, performance_3y: 23.7, aum: 4_500_000_000, management_fee: 1.809, subscription_cutoff: "11:00", settlement_delay_days: 3 },
  { isin: "GLOBAL-INVESTORS", name: "Global Investors", fund_type: "DIVERSIFIE", vl: 22300, vl_date: "2026-10-01", srri: 5, horizon_years: 5, share_class: "DISTRIBUTION", entry_fee: 1, exit_fee: 0, performance_fee: 0, performance_ytd: 8.7, performance_1y: 7.9, performance_3y: 20.3, aum: 5_500_000_000, management_fee: 2.322, subscription_cutoff: "11:00", settlement_delay_days: 3 },
  { isin: "SAHAM-PERFORMANCE", name: "Saham Performance", fund_type: "ACTIONS", vl: 19800, vl_date: "2026-10-01", srri: 5, performance_ytd: 10.2, performance_1y: 8.8, performance_3y: 21.9, aum: 3_800_000_000, management_fee: 1.9, subscription_cutoff: "11:00", settlement_delay_days: 3 },
];

const CACHE_TTL_MS = 60_000;
let cache = null;
let cachedAt = 0;
let inflight = null;

async function fetchFunds() {
  const { items } = await base44.entities.Fund.filter({ is_active: true }, { sort: "name", limit: 100 });
  if (items.length > 0) return items;
  const created = await base44.entities.Fund.bulkCreate(SEED_FUNDS);
  return Array.isArray(created) && created.length > 0 ? created : SEED_FUNDS;
}

/** Charge le catalogue (cache 60 s, requête dédupliquée entre pages). */
export async function loadFunds({ force = false } = {}) {
  if (!force && cache && Date.now() - cachedAt < CACHE_TTL_MS) return cache;
  if (!inflight) {
    inflight = fetchFunds()
      .then((funds) => {
        cache = funds;
        cachedAt = Date.now();
        return funds;
      })
      .finally(() => { inflight = null; });
  }
  return inflight;
}

/** À appeler après création/modification d'un fonds (côté admin). */
export function invalidateFundsCache() {
  cache = null;
  cachedAt = 0;
}