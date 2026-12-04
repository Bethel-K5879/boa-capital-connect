import React from 'react';
import { quoteStatus, formatQuoteTime } from '@/lib/marketFreshness';
import { cn } from '@/lib/utils';

const STYLES = {
  fresh: { dot: "bg-brand-green", pill: "bg-brand-green-soft text-brand-green-text" },
  stale: { dot: "bg-orange", pill: "bg-orange-soft text-orange" },
  reference: { dot: "bg-muted-foreground/60", pill: "bg-muted text-muted-foreground" },
};

/** Origine et âge des cours affichés (différé BRVM de 15 min). */
export default function QuoteFreshness({ at, className }) {
  const status = quoteStatus(at);
  const style = STYLES[status];
  const label =
    status === "reference" ? "Cours de référence — non synchronisé"
      : status === "stale" ? `Dernière synchro ${formatQuoteTime(at)}`
      : `Cours différés 15 min · ${formatQuoteTime(at)}`;

  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium", style.pill, className)}>
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", style.dot)} />
      {label}
    </span>
  );
}