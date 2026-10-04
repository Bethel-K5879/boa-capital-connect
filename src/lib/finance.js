/**
 * Utilitaires financiers partagés — BOA Capital Connect.
 * Convention: montants XOF entiers (sans décimale), snake_case, UUID v4, ISO 8601 UTC.
 */

/** Formate un montant XOF avec séparateurs de milliers. */
export function formatXOF(amount) {
  if (amount == null || isNaN(amount)) return "—";
  return new Intl.NumberFormat("fr-FR").format(Math.round(amount)) + " FCFA";
}

/** Formate un montant XOF court (K/M). */
export function formatXOFShort(amount) {
  if (amount == null || isNaN(amount)) return "—";
  const a = Math.abs(amount);
  if (a >= 1_000_000_000) return (amount / 1_000_000_000).toFixed(1) + " Md";
  if (a >= 1_000_000) return (amount / 1_000_000).toFixed(1) + " M";
  if (a >= 1_000) return (amount / 1_000).toFixed(0) + " K";
  return String(amount);
}

/** Génère un UUID v4. */
export function uuidv4() {
  return crypto.randomUUID ? crypto.randomUUID() :
    "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    });
}

/** Formate un pourcentage avec signe. */
export function formatPercent(value, digits = 2) {
  if (value == null || isNaN(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return sign + value.toFixed(digits) + " %";
}

/** Formate une date ISO en fr. */
export function formatDate(iso, withTime = false) {
  if (!iso) return "—";
  const d = new Date(iso);
  const opts = { day: "2-digit", month: "short", year: "numeric" };
  if (withTime) { opts.hour = "2-digit"; opts.minute = "2-digit"; }
  return d.toLocaleDateString("fr-FR", opts);
}

/** Couleur sémantique hausse/baisse — [À CONFIRMER] charte ne définit pas ces couleurs. */
export function priceColorClass(value) {
  if (value > 0) return "text-emerald-600";
  if (value < 0) return "text-red-600";
  return "text-muted-foreground";
}

/** Variance en % entre deux prix. */
export function priceChangePct(current, previous) {
  if (!previous) return 0;
  return ((current - previous) / previous) * 100;
}