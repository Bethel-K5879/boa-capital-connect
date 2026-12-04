import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '@/components/brand/StatusBadge';
import EntityBadge from '@/components/brand/EntityBadge';
import { formatXOF, formatDate } from '@/lib/finance';
import { cn } from '@/lib/utils';

export default function OrdersCard({ orders }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="truncate text-[0.9375rem] font-semibold">Ordres récents</h3>
          <EntityBadge entity="SGI" />
        </div>
        <Link to="/account?tab=historique" className="shrink-0 text-xs font-medium text-brand-blue hover:underline">
          Historique
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 border-t border-border/70 px-6 py-12 text-center">
          <p className="text-sm font-medium">Aucun ordre</p>
          <p className="text-xs text-muted-foreground">Vos ordres BRVM apparaîtront ici.</p>
        </div>
      ) : (
        <div className="divide-y divide-border/70 border-t border-border/70">
          {orders.map((o) => (
            <Link
              key={o.id}
              to={`/securities/${o.instrument_symbol}`}
              className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-xs md:text-[10px] font-semibold",
                    o.side === "ACHAT"
                      ? "bg-brand-green-soft text-brand-green-text"
                      : "bg-destructive/10 text-destructive"
                  )}
                >
                  {o.side}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{o.instrument_symbol}</p>
                  <p className="tnum truncate text-[11px] text-muted-foreground">
                    {o.quantity} titres · {formatXOF(o.estimated_amount)} · {formatDate(o.transmitted_at || o.created_date)}
                  </p>
                </div>
              </div>
              <StatusBadge status={o.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}