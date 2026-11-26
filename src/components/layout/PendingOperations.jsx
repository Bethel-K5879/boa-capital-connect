import React from 'react';
import { Loader2 } from 'lucide-react';
import { usePendingOperations } from '@/lib/pendingOperations';
import { formatXOF } from '@/lib/finance';

/** Lignes des opérations en cours de transmission (affichage optimiste). */
export default function PendingOperations() {
  const ops = usePendingOperations();
  if (ops.length === 0) return null;

  return (
    <div className="mb-4 space-y-2" aria-live="polite">
      {ops.map((op) => (
        <div key={op.id} className="flex min-h-11 items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-soft">
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-brand-blue" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{op.label}</p>
            <p className="text-xs text-muted-foreground">En cours de traitement…</p>
          </div>
          {op.amount > 0 && <span className="tnum shrink-0 text-sm font-semibold">{formatXOF(op.amount)}</span>}
        </div>
      ))}
    </div>
  );
}