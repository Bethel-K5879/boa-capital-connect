import React from 'react';
import { cn } from '@/lib/utils';

const GREEN = "bg-brand-green-soft text-brand-green-text";
const BLUE = "bg-brand-blue-soft text-brand-blue";
const TEAL = "bg-brand-teal-soft text-brand-teal";
const AMBER = "bg-orange-soft text-orange";
const RED = "bg-destructive/10 text-destructive";
const NEUTRAL = "bg-muted text-muted-foreground";

const statusConfig = {
  RECU: { label: "Reçu", className: NEUTRAL },
  VALIDE_PRE_TRADE: { label: "Validé pré-trade", className: BLUE },
  TRANSMIS: { label: "Transmis", className: BLUE },
  PARTIELLEMENT_EXECUTE: { label: "Partiellement exécuté", className: AMBER },
  EXECUTE: { label: "Exécuté", className: GREEN },
  REJETE: { label: "Rejeté", className: RED },
  ANNULE: { label: "Annulé", className: NEUTRAL },
  EXPIRE: { label: "Expiré", className: NEUTRAL },
  NON_SOUMIS: { label: "Non soumis", className: NEUTRAL },
  EN_COURS: { label: "En cours", className: AMBER },
  VALIDE: { label: "Validé", className: GREEN },
};

export default function StatusBadge({ status, className }) {
  const cfg = statusConfig[status] || { label: status, className: NEUTRAL };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap",
        cfg.className,
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {cfg.label}
    </span>
  );
}

export { TEAL };