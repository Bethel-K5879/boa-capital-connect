import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatXOF, formatPercent, priceChangePct } from '@/lib/finance';
import { ChevronRight, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function PositionsCard({ title, positions, emptyText, footerTo, footerLabel }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base text-brand-blue">{title}</CardTitle>
        {footerTo && (
          <Link to={footerTo}>
            <Button variant="ghost" size="sm" className="text-xs">{footerLabel} <ChevronRight className="w-3.5 h-3.5" /></Button>
          </Link>
        )}
      </CardHeader>
      <CardContent>
        {positions.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">{emptyText}</div>
        ) : (
          <div className="space-y-2">
            {positions.slice(0, 5).map((pos) => {
              const pnl = (pos.current_price - pos.average_cost) * pos.quantity;
              const pnlPct = pos.average_cost ? priceChangePct(pos.current_price, pos.average_cost) : 0;
              return (
                <div key={pos.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{pos.instrument_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {pos.quantity} {pos.instrument_type === "ACTION" ? "titres" : "parts"} · PRU {formatXOF(pos.average_cost)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold">{formatXOF(pos.valuation)}</p>
                    <p className={`text-xs flex items-center justify-end gap-0.5 ${pnl >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                      {pnl >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {formatPercent(pnlPct)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}