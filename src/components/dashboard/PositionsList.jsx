import React from 'react';
import { Link } from 'react-router-dom';
import EntityBadge from '@/components/brand/EntityBadge';
import { formatXOF, formatPercent, priceChangePct } from '@/lib/finance';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Positions d'un périmètre : une seule surface, lignes séparées par des filets. */
export default function PositionsList({ title, entity, positions, emptyText, footerTo }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="truncate text-[0.9375rem] font-semibold">{title}</h3>
          <EntityBadge entity={entity} />
        </div>
        {footerTo && (
          <Link to={footerTo} className="shrink-0 text-xs font-medium text-brand-blue hover:underline">
            Tout voir
          </Link>
        )}
      </div>

      {positions.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 border-t border-border/70 px-6 py-12 text-center">
          <p className="text-sm font-medium">Aucune position</p>
          <p className="max-w-[36ch] text-xs text-muted-foreground">{emptyText}</p>
        </div>
      ) : (
        <div className="divide-y divide-border/70 border-t border-border/70">
          {positions.slice(0, 5).map((pos) => {
            const pnl = (pos.current_price - pos.average_cost) * pos.quantity;
            const pnlPct = pos.average_cost ? priceChangePct(pos.current_price, pos.average_cost) : 0;
            const unit = pos.instrument_type === "ACTION" ? "titres" : "parts";
            return (
              <div key={pos.id} className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{pos.instrument_name}</p>
                  <p className="tnum mt-0.5 text-[11px] text-muted-foreground">
                    {pos.quantity} {unit} · PRU {formatXOF(pos.average_cost)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="tnum text-sm font-semibold">{formatXOF(pos.valuation)}</p>
                  <p
                    className={cn(
                      "tnum mt-0.5 inline-flex items-center gap-0.5 text-[11px] font-medium",
                      pnl >= 0 ? "text-brand-green-text" : "text-destructive"
                    )}
                  >
                    {pnl >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {formatPercent(pnlPct)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}