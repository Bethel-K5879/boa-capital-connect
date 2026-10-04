import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Badge identifiant l'entité légale (SGI / SGO / TRANSVERSE).
 * Renforce la séparation des périmètres réglementaires.
 */
export default function EntityBadge({ entity, className }) {
  const cfg = {
    SGI: { label: "Securities", sub: "SGI", className: "bg-brand-blue-soft text-brand-blue border-brand-blue/20" },
    SGO: { label: "Asset Management", sub: "SGO", className: "bg-brand-green-soft text-brand-green border-brand-green/20" },
    TRANSVERSE: { label: "Transverse", sub: "M3", className: "bg-muted text-muted-foreground border-border" },
  }[entity] || { label: entity, sub: "", className: "bg-muted text-muted-foreground border-border" };

  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium", cfg.className, className)}>
      <span className="font-bold">{cfg.sub}</span>
      <span className="opacity-70">·</span>
      <span>{cfg.label}</span>
    </span>
  );
}