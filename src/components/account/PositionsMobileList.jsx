import React from 'react';
import { formatXOF } from '@/lib/finance';
import { cn } from '@/lib/utils';

/** Positions en lignes empilées (mobile, < sm) : même contenu que le tableau. */
export default function PositionsMobileList({ positions }) {
  return (
    <ul className="divide-y divide-border/70 sm:hidden">
      {positions.map((p) => {
        const pnl = (p.current_price - p.average_cost) * p.quantity;
        return (
          <li key={p.id} className="flex min-h-11 items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{p.instrument_name}</p>
              <p className="tnum text-xs text-muted-foreground">
                {p.instrument_symbol} · {p.quantity} × {formatXOF(p.current_price)}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="tnum text-sm font-semibold">{formatXOF(p.valuation)}</p>
              <p className={cn("tnum text-xs font-medium", pnl >= 0 ? "text-brand-green-text" : "text-destructive")}>
                {pnl >= 0 ? "+" : ""}{formatXOF(pnl)}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}