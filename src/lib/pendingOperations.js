import { useSyncExternalStore } from 'react';

/**
 * Opérations en cours d'envoi (affichage optimiste).
 * Chaque opération porte les variations de solde attendues : { SGI, SGO } en XOF.
 */
let ops = [];
let seq = 0;
const listeners = new Set();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function addPending(op) {
  const id = ++seq;
  ops = [...ops, { ...op, id }];
  emit();
  return id;
}

export function removePending(id) {
  ops = ops.filter((o) => o.id !== id);
  emit();
}

export function usePendingOperations() {
  return useSyncExternalStore(subscribe, () => ops);
}

/** Solde affiché = solde serveur + variations attendues des opérations en cours. */
export function applyPendingBalances(portfolio, pending) {
  if (!portfolio || pending.length === 0) return portfolio;
  let sgi = portfolio.sgi_cash_balance || 0;
  let sgo = portfolio.sgo_cash_balance || 0;
  for (const op of pending) {
    sgi += op.deltas?.SGI || 0;
    sgo += op.deltas?.SGO || 0;
  }
  return { ...portfolio, sgi_cash_balance: sgi, sgo_cash_balance: sgo };
}