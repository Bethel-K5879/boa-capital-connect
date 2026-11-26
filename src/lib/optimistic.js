import { addPending, removePending } from '@/lib/pendingOperations';
import { refreshPortfolio } from '@/hooks/usePortfolio';

/**
 * Applique immédiatement l'effet attendu d'une opération (ligne en cours + solde ajusté),
 * puis se recale sur la réponse serveur. En cas d'échec, l'effet est annulé et l'erreur remonte.
 * Les contrôles (PIN, provision, pré-trade) restent intégralement côté serveur.
 */
export async function runOptimistic(op, run) {
  const id = addPending(op);
  try {
    const res = await run();
    await refreshPortfolio();
    return res;
  } finally {
    removePending(id);
  }
}