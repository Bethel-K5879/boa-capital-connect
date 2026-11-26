import { useState, useEffect, useMemo, useReducer } from 'react';
import { base44 } from '@/api/base44Client';
import { accountAction } from '@/lib/operations';
import { usePendingOperations, applyPendingBalances } from '@/lib/pendingOperations';
import { useRefreshHandler } from '@/lib/refreshRegistry';

/**
 * Hook central pour la gestion du portefeuille utilisateur.
 * Charge le portfolio (soldes espèces SGI/SGO, KYC, PIN) et les positions.
 * Cache mémoire partagé (30 s) entre toutes les pages ; `refresh()` force une relecture
 * et met à jour toutes les instances. Les soldes affichés intègrent les opérations en cours.
 */

const CACHE_TTL_MS = 30_000;
let shared = null;
let inflight = null;
const listeners = new Set();

async function fetchPortfolioData() {
  // Le portefeuille est lu (et initialisé si besoin) côté serveur : aucun solde ni statut posé par le client
  const [portfolio, positionsPage] = await Promise.all([
    accountAction("get"),
    base44.entities.Position.filter({}, { sort: "-created_date", limit: 100 }),
  ]);
  return { portfolio, positions: positionsPage.items };
}

function load(force) {
  if (!force && shared && Date.now() - shared.at < CACHE_TTL_MS) return Promise.resolve(shared);
  if (!inflight) {
    inflight = fetchPortfolioData()
      .then((data) => {
        shared = { ...data, at: Date.now() };
        listeners.forEach((l) => l());
        return shared;
      })
      .finally(() => { inflight = null; });
  }
  return inflight;
}

export function refreshPortfolio() {
  return load(true).catch((e) => console.error("usePortfolio error", e));
}

export function usePortfolio() {
  const [, rerender] = useReducer((x) => x + 1, 0);
  const [loading, setLoading] = useState(!shared);
  const pending = usePendingOperations();

  useEffect(() => {
    listeners.add(rerender);
    load(false)
      .catch((e) => console.error("usePortfolio error", e))
      .finally(() => setLoading(false));
    return () => { listeners.delete(rerender); };
  }, []);

  useRefreshHandler(refreshPortfolio);

  const serverPortfolio = shared?.portfolio ?? null;
  const portfolio = useMemo(() => applyPendingBalances(serverPortfolio, pending), [serverPortfolio, pending]);

  return { portfolio, positions: shared?.positions ?? [], loading, refresh: refreshPortfolio };
}