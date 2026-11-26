import React from 'react';
import { cn } from '@/lib/utils';

const srriLabels = {
  1: "Très faible",
  2: "Faible",
  3: "Faible à modéré",
  4: "Modéré",
  5: "Modéré à élevé",
  6: "Élevé",
  7: "Très élevé",
};

/** Échelle de risque SRRI 1-7 en sept segments. */
export default function SrriBadge({ srri, className, showLabel = true }) {
  const level = Math.max(1, Math.min(7, srri || 1));

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <span className="flex items-center gap-[3px]" aria-hidden="true">
        {Array.from({ length: 7 }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 w-1.5 rounded-[2px]",
              i < level ? "bg-brand-teal" : "bg-border"
            )}
          />
        ))}
      </span>
      {showLabel && (
        <span className="text-[11px] text-muted-foreground">
          {level}/7 · {srriLabels[level]}
        </span>
      )}
    </div>
  );
}