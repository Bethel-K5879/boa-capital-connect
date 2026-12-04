/**
 * Fraîcheur des cotations BRVM.
 * La BRVM publie un cours différé de 15 minutes : on ne parle jamais de « temps réel ».
 */

/** Au-delà, le cours affiché n'est plus présenté comme celui du jour. */
export const STALE_AFTER_MS = 30 * 60 * 1000;

/** Horodatage de la dernière synchronisation d'un titre (0 si jamais synchronisé). */
export function quoteTime(security) {
  const ts = security?.quotes_updated_at ? Date.parse(security.quotes_updated_at) : NaN;
  return Number.isFinite(ts) ? ts : 0;
}

/** Synchronisation la plus récente d'une liste de titres. */
export function latestQuoteTime(list = []) {
  return list.reduce((max, s) => Math.max(max, quoteTime(s)), 0);
}

/** « fresh » (synchronisé récemment), « stale » (ancien) ou « reference » (jamais synchronisé). */
export function quoteStatus(ts) {
  if (!ts) return "reference";
  return Date.now() - ts > STALE_AFTER_MS ? "stale" : "fresh";
}

/** Durée lisible : « il y a 4 min », « il y a 2 h », sinon date courte. */
export function formatQuoteTime(ts) {
  if (!ts) return "—";
  const minutes = Math.round((Date.now() - ts) / 60000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  return new Date(ts).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}