import { base44 } from '@/api/base44Client';

function toError(e) {
  const data = e?.response?.data || e?.data;
  const err = new Error(data?.error || e?.message || "Erreur inconnue");
  err.code = data?.code;
  return err;
}

/** Erreur liée au PIN (incorrect, non défini, bloqué) : affichée dans la fenêtre de saisie du PIN. */
export function isPinError(e) {
  return e?.code === "PIN" || e?.code === "PIN_NOT_SET";
}

/** Opération financière exécutée et contrôlée côté serveur (ordre, souscription, arbitrage, espèces). */
export async function runOperation(type, payload) {
  try {
    const res = await base44.functions.invoke('executeOperation', { type, ...payload });
    return res.data;
  } catch (e) {
    throw toError(e);
  }
}

/** Portefeuille de l'utilisateur : get | submit_kyc | set_pin. */
export async function accountAction(action, payload = {}) {
  try {
    const res = await base44.functions.invoke('accountProfile', { action, ...payload });
    return res.data.portfolio;
  } catch (e) {
    throw toError(e);
  }
}