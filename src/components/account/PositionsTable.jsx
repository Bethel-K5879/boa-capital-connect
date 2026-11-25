import React from 'react';
import { formatXOF } from '@/lib/finance';

/** Positions détenues (titres SGI ou parts OPCVM SGO). */
export default function PositionsTable({ positions }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground uppercase">
            <th className="text-left font-medium px-3 sm:px-4 py-2.5">Instrument</th>
            <th className="text-right font-medium px-3 sm:px-4 py-2.5">Quantité</th>
            <th className="text-right font-medium px-4 py-2.5 hidden sm:table-cell">PRU</th>
            <th className="text-right font-medium px-4 py-2.5 hidden sm:table-cell">Cours</th>
            <th className="text-right font-medium px-3 sm:px-4 py-2.5">Valorisation</th>
            <th className="text-right font-medium px-4 py-2.5 hidden sm:table-cell">P&L</th>
          </tr>
        </thead>
        <tbody>
          {positions.map((p) => {
            const pnl = (p.current_price - p.average_cost) * p.quantity;
            return (
              <tr key={p.id} className="border-b border-border/60 hover:bg-muted/40">
                <td className="px-3 sm:px-4 py-3">
                  <p className="font-medium text-sm">{p.instrument_name}</p>
                  <p className="text-xs text-muted-foreground">{p.instrument_symbol}</p>
                </td>
                <td className="px-3 sm:px-4 py-3 text-right whitespace-nowrap">{p.quantity}</td>
                <td className="px-4 py-3 text-right text-muted-foreground hidden sm:table-cell">{formatXOF(p.average_cost)}</td>
                <td className="px-4 py-3 text-right hidden sm:table-cell">{formatXOF(p.current_price)}</td>
                <td className="px-3 sm:px-4 py-3 text-right font-semibold whitespace-nowrap">{formatXOF(p.valuation)}</td>
                <td className="px-4 py-3 text-right hidden sm:table-cell">
                  <span className={pnl >= 0 ? "text-emerald-600" : "text-red-600"}>
                    {pnl >= 0 ? "+" : ""}{formatXOF(pnl)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}