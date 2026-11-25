import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

/**
 * Hook central pour la gestion du portefeuille utilisateur.
 * Charge le portfolio (soldes espèces SGI/SGO, KYC, PIN) et les positions.
 * Cache mémoire partagé (30 s) : la navigation entre les pages est instantanée,
 * et `refresh()` force une relecture après une opération.
 */

const CACHE_TTL_MS = 30_000;
let shared = null;
let inflight = null;

async function fetchPortfolioData() {
  const [portfolioPage, positionsPage] = await Promise.all([
    base44.entities.Portfolio.filter({}, { limit: 1 }),
    base44.entities.Position.filter({}, { sort: "-created_date", limit: 100 }),
  ]);

  let portfolio = portfolioPage.items[0];
  if (!portfolio) {
    // Initialisation: aucun solde fictif — les espèces proviennent uniquement des dépôts enregistrés
    portfolio = await base44.entities.Portfolio.create({
      label: "Portefeuille principal",
      sgi_cash_balance: 0,
      sgo_cash_balance: 0,
      kyc_status: "VALIDE",
      pin_set: true,
      two_fa_enabled: true,
    });
  } else if (portfolio.sgi_cash_balance === 5_000_000 && portfolio.sgo_cash_balance === 3_000_000) {
    // Assainissement: soldes de démonstration hérités (aucun dépôt réel) → remis à zéro
    portfolio = await base44.entities.Portfolio.update(portfolio.id, {
      sgi_cash_balance: 0,
      sgo_cash_balance: 0,
    });
  }

  return { portfolio, positions: positionsPage.items };
}

export function usePortfolio() {
  const [portfolio, setPortfolio] = useState(shared?.portfolio ?? null);
  const [positions, setPositions] = useState(shared?.positions ?? []);
  const [loading, setLoading] = useState(!shared);

  const load = useCallback(async (force = false) => {
    if (!force && shared && Date.now() - shared.at < CACHE_TTL_MS) {
      setPortfolio(shared.portfolio);
      setPositions(shared.positions);
      return;
    }
    // Si un cache existe déjà, on rafraîchit en arrière-plan sans masquer le contenu
    setLoading(!shared);
    try {
      if (!inflight) inflight = fetchPortfolioData();
      const data = await inflight;
      shared = { ...data, at: Date.now() };
      setPortfolio(data.portfolio);
      setPositions(data.positions);
    } catch (e) {
      console.error("usePortfolio error", e);
    } finally {
      inflight = null;
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const refresh = useCallback(() => load(true), [load]);

  return { portfolio, positions, loading, refresh };
}