import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Pastille de périmètre réglementaire (SGI / SGO / transverse).
 * Chaque périmètre garde sa teinte sur toute l'application.
 */
const TONES = {
  SGI: { sub: "SGI", label: "Securities", className: "bg-brand-blue-soft text-brand-blue" },
  SGO: { sub: "SGO", label: "Asset Management", className: "bg-brand-teal-soft text-brand-teal" },
  TRANSVERSE: { sub: "Groupe", label: "Transverse", className: "bg-muted text-muted-foreground" },
};

export default function EntityBadge({ entity, className }) {
  const cfg = TONES[entity] || { sub: entity, label: "", className: "bg-muted text-muted-foreground" };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
        cfg.className,
        className
      )}
    >
      <span className="font-semibold tracking-wide">{cfg.sub}</span>
      {cfg.label && (
        <>
          <span className="opacity-40">·</span>
          <span className="opacity-80">{cfg.label}</span>
        </>
      )}
    </span>
  );
}