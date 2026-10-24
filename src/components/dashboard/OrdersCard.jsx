import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import StatusBadge from '@/components/brand/StatusBadge';
import { formatXOF, formatDate } from '@/lib/finance';
import { FileClock } from 'lucide-react';

export default function OrdersCard({ orders }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base text-brand-blue">Ordres récents (SGI)</CardTitle>
        <Link to="/transactions">
          <Button variant="ghost" size="sm" className="text-xs"><FileClock className="w-3.5 h-3.5 mr-1" /> Historique</Button>
        </Link>
      </CardHeader>
      <CardContent>
        {orders.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">Aucun ordre enregistré</p>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <Link key={o.id} to={`/securities/${o.instrument_symbol}`} className="flex items-center justify-between gap-3 text-sm hover:bg-muted/40 rounded-lg px-2 py-1.5 -mx-2 transition-colors">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded shrink-0 ${o.side === "ACHAT" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>{o.side}</span>
                  <span className="font-medium shrink-0">{o.instrument_symbol}</span>
                  <span className="text-xs text-muted-foreground truncate hidden sm:inline">{o.quantity} titres · {formatXOF(o.estimated_amount)}</span>
                  <span className="text-xs text-muted-foreground shrink-0 hidden md:inline">{formatDate(o.transmitted_at || o.created_date)}</span>
                </div>
                <StatusBadge status={o.status} />
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}