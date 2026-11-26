import React from 'react';
import { Button } from '@/components/ui/button';
import EntityBadge from '@/components/brand/EntityBadge';
import { formatXOF } from '@/lib/finance';
import { ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Compte espèces d'une entité (SGI ou SGO) avec actions de mouvement. */
export default function CashCard({ entity, label, balance, onAction }) {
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
        <Button variant="outline" size="sm" className="flex-1" onClick={onAction}>
          <ArrowDownToLine className="h-3.5 w-3.5" /> Recharger
        </Button>
        <Button variant="outline" size="sm" className="flex-1" onClick={onAction}>
          <ArrowUpFromLine className="h-3.5 w-3.5" /> Retirer
        </Button>
      </div>
    </div>
  );
}