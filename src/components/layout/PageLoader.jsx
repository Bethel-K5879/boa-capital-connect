import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Indicateur de chargement unique de l'application.
 * `compact` pour un chargement à l'intérieur d'une carte.
 */
export default function PageLoader({ compact = false, className }) {
  return (
    <div className={cn("flex items-center justify-center", compact ? "py-10" : "py-20", className)}>
      <div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" />
    </div>
  );
}