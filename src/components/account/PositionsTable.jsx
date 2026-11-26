import React from 'react';
import { formatXOF } from '@/lib/finance';
import { cn } from '@/lib/utils';
import PositionsMobileList from '@/components/account/PositionsMobileList';

/** Positions détenues (titres SGI ou parts OPCVM SGO). */
export default function PositionsTable({ positions }) {
  return (
    <>
    <PositionsMobileList positions={positions} />
    <div className="hidden overflow-x-auto sm:block">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/60 text-[0.6875rem] uppercase tracking-[0.06em] text-muted-foreground">
            <th className="px-4 py-3 text-left font-medium">Instrument</th>
            <th className="px-4 py-3 text-right font-medium">Quantité</th>
            <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">PRU</th>
            <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">Cours</th>
            <th className="px-4 py-3 text-right font-medium">Valorisation</th>
            <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">P&L</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {positions.map((p) => {
            const pnl = (p.current_price - p.average_cost) * p.quantity;
            return (
              <tr key={p.id} className="transition-colors hover:bg-muted/40">
                <td className="px-4 py-3.5">
                  <p className="text-sm font-medium">{p.instrument_name}</p>
                  <p className="text-[11px] text-muted-foreground">{p.instrument_symbol}</p>
                </td>
                <td className="tnum whitespace-nowrap px-4 py-3.5 text-right">{p.quantity}</td>
                <td className="tnum hidden px-4 py-3.5 text-right text-muted-foreground sm:table-cell">
                  {formatXOF(p.average_cost)}
                </td>
                <td className="tnum hidden px-4 py-3.5 text-right sm:table-cell">{formatXOF(p.current_price)}</td>
                <td className="tnum whitespace-nowrap px-4 py-3.5 text-right font-semibold">
                  {formatXOF(p.valuation)}
                </td>
                <td className="hidden px-4 py-3.5 text-right sm:table-cell">
                  <span className={cn("tnum font-medium", pnl >= 0 ? "text-brand-green-text" : "text-destructive")}>
                    {pnl >= 0 ? "+" : ""}
                    {formatXOF(pnl)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    </>
  );
}