import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Filtres de l'historique par type de fonds.
 * Puce défilante sur téléphone, retour à la ligne sur tablette et ordinateur.
 */
export default function TransactionFilters({ value, onChange, options }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin sm:flex-wrap sm:overflow-visible sm:pb-0">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            aria-pressed={active}
            className={cn(
              "shrink-0 min-h-9 px-3 rounded-full border text-xs sm:text-sm font-medium transition-colors touch-manipulation",
              active
                ? "bg-brand-blue text-white border-brand-blue shadow-sm"
                : "border-border text-muted-foreground hover:border-brand-blue/40 hover:text-brand-blue"
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}