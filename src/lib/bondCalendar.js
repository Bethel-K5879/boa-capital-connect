/** Utilitaires d'affichage du calendrier des émissions UMOA-Titres. */

export const isoDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Grille du mois, semaine du lundi au dimanche (cases vides = null). */
export function monthMatrix(year, month) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < offset; i += 1) cells.push(null);
  for (let d = 1; d <= days; d += 1) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export const formatMillions = (n) =>
  `${Number(n || 0).toLocaleString('fr-FR')} M FCFA`;

export function formatLongDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatShortDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Statuts tels que publiés par UMOA-Titres. */
export const ISSUE_STATUS = {
  PLANIFIEE: { label: 'Planifiée', chip: 'bg-brand-blue-soft text-brand-blue', dot: 'bg-brand-blue' },
  REALISEE: { label: 'Réalisée', chip: 'bg-brand-green-soft text-brand-green-text', dot: 'bg-brand-green' },
  ANNULEE: { label: 'Annulée', chip: 'bg-destructive/10 text-destructive', dot: 'bg-destructive' },
  REPORTEE: { label: 'Reportée', chip: 'bg-orange-soft text-orange', dot: 'bg-orange' },
};