import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import EntityBadge from '@/components/brand/EntityBadge';
import { formatXOF } from '@/lib/finance';
import { Wallet, Landmark, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';

/** Compte espèces d'une entité (SGI ou SGO) avec actions de mouvement. */
export default function CashCard({ entity, label, balance, onAction }) {
  const isSgi = entity === "SGI";
  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <EntityBadge entity={entity} />
            <p className="text-xs text-muted-foreground mt-2">{label}</p>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isSgi ? "bg-brand-blue-soft text-brand-blue" : "bg-orange-soft text-accent"}`}>
            {isSgi ? <Wallet className="w-5 h-5" /> : <Landmark className="w-5 h-5" />}
          </div>
        </div>
        <p className="text-xl sm:text-2xl font-bold text-foreground break-words">{formatXOF(balance)}</p>
        <div className="flex gap-2 mt-4">
          <Button size="sm" variant="outline" className="flex-1 min-h-9" onClick={onAction}>
            <ArrowDownToLine className="w-3.5 h-3.5 mr-1.5" /> Recharger
          </Button>
          <Button size="sm" variant="outline" className="flex-1 min-h-9" onClick={onAction}>
            <ArrowUpFromLine className="w-3.5 h-3.5 mr-1.5" /> Retirer
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}