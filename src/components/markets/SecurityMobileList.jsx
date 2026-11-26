import React from 'react';
import { formatXOF, formatPercent, priceChangePct } from '@/lib/finance';
import { Button } from '@/components/ui/button';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

/** Cotations en lignes empilées (mobile, < sm) : même contenu que le tableau. */
export default function SecurityMobileList({ securities, onOpen, onTrade }) {
  return (
    <ul className="divide-y divide-border/70 sm:hidden">
      {securities.map((s) => {
        const change = priceChangePct(s.last_price, s.previous_close);
        const up = change > 0, down = change < 0;
        return (
          <li key={s.id || s.symbol} className="flex items-center gap-3 px-4 py-3">
            <button type="button" onClick={() => onOpen(s)} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-brand-blue">{s.symbol}</p>
                <p className="truncate text-xs text-muted-foreground">{s.name}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="tnum text-sm font-medium">{formatXOF(s.last_price)}</p>
                <span className={`tnum mt-0.5 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${up ? "bg-brand-green-soft text-brand-green-text" : down ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>
                  {up ? <ArrowUpRight className="h-3 w-3" /> : down ? <ArrowDownRight className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                  {formatPercent(change)}
                </span>
              </div>
            </button>
            <Button size="sm" variant="outline" onClick={() => onTrade(s)}>Négocier</Button>
          </li>
        );
      })}
    </ul>
  );
}