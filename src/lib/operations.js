import { base44 } from '@/api/base44Client';

function errorMessage(e) {
  return e?.response?.data?.error || e?.data?.error || e?.message || "Erreur inconnue";
}

/** Opération financière exécutée et contrôlée côté serveur (ordre, souscription, arbitrage, espèces). */
export async function runOperation(type, payload) {
  try {
    const res = await base44.functions.invoke('executeOperation', { type, ...payload });
    return res.data;
  } catch (e) {
    throw new Error(errorMessage(e));
  }
}

/** Portefeuille de l'utilisateur : get | submit_kyc | set_pin. */
export async function accountAction(action) {
  try {
    const res = await base44.functions.invoke('accountProfile', { action });
    return res.data.portfolio;
  } catch (e) {
    throw new Error(errorMessage(e));
  }
}