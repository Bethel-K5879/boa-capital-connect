import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { accountAction } from '@/lib/operations';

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
  // Le portefeuille est lu (et initialisé si besoin) côté serveur : aucun solde ni statut posé par le client
  const [portfolio, positionsPage] = await Promise.all([
    accountAction("get"),
    base44.entities.Position.filter({}, { sort: "-created_date", limit: 100 }),
  ]);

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