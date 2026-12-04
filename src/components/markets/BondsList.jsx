import React from 'react';
import { formatXOF } from '@/lib/finance';

/** Marché obligataire BRVM : lignes empilées (mobile) et tableau (bureau). */
export default function BondsList({ bonds }) {
  return (
    <>
      <ul className="divide-y divide-border/70 sm:hidden">
        {bonds.map((b) => (
          <li key={b.id || b.symbol} className="px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-brand-blue">{b.symbol}</p>
                <p className="truncate text-xs text-muted-foreground">{b.name}</p>
              </div>
              <p className="tnum shrink-0 text-sm font-medium">{formatXOF(b.last_price)}</p>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Coupon couru : <span className="tnum">{formatXOF(b.coupon_couru || 0)}</span>
            </p>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/60 text-[0.6875rem] uppercase tracking-[0.06em] text-muted-foreground">
              <th className="text-left font-medium px-4 py-2.5">Code</th>
              <th className="text-left font-medium px-4 py-2.5">Émetteur / libellé</th>
              <th className="text-right font-medium px-4 py-2.5">Cours du jour</th>
              <th className="text-right font-medium px-4 py-2.5">Coupon couru</th>
            </tr>
          </thead>
          <tbody>
            {bonds.map((b) => (
              <tr key={b.id || b.symbol} className="border-b border-border/70">
                <td className="px-4 py-3 font-semibold text-brand-blue whitespace-nowrap">{b.symbol}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{b.name}</td>
                <td className="tnum px-4 py-3 text-right font-medium">{formatXOF(b.last_price)}</td>
                <td className="tnum px-4 py-3 text-right text-muted-foreground">{formatXOF(b.coupon_couru || 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}