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

const srriColors = [
  "",
  "bg-green-100 text-green-800 border-green-300",
  "bg-green-100 text-green-800 border-green-300",
  "bg-lime-100 text-lime-800 border-lime-300",
  "bg-yellow-100 text-yellow-800 border-yellow-300",
  "bg-amber-100 text-amber-800 border-amber-300",
  "bg-orange-100 text-orange-800 border-orange-300",
  "bg-red-100 text-red-800 border-red-300",
];

export default function SrriBadge({ srri, className }) {
  const level = Math.max(1, Math.min(7, srri || 1));
  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      <span className={cn("inline-flex items-center justify-center w-7 h-7 rounded-md border font-bold text-sm", srriColors[level])}>
        {level}
      </span>
      <span className="text-xs text-muted-foreground">{srriLabels[level]}</span>
    </div>
  );
}