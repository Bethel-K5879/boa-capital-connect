import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import EntityBadge from '@/components/brand/EntityBadge';
import { formatXOF } from '@/lib/finance';
import { cn } from '@/lib/utils';

/** Solde espèces d'un périmètre, avec son trait de couleur et ses actions. */
export default function CashBalanceCard({ entity, label, balance }) {
  const isSgi = entity === "SGI";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card p-5 shadow-card sm:p-6">
      <span className={cn("absolute inset-x-0 top-0 h-1", isSgi ? "bg-brand-blue" : "bg-brand-teal")} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="label-xs">{label}</p>
          <p className="amount mt-2 text-[clamp(1.375rem,2.1vw,1.875rem)]">{formatXOF(balance || 0)}</p>
        </div>
        <EntityBadge entity={entity} />
      </div>
      <div className="mt-5 flex gap-2">
        <Button asChild variant="outline" size="sm">
          <Link to="/account?tab=depots">Déposer</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link to="/account?tab=depots">Retirer</Link>
        </Button>
      </div>
    </div>
  );
}