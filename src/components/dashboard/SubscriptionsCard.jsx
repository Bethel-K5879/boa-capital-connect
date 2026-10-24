import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import StatusBadge from '@/components/brand/StatusBadge';
import { formatXOF, formatDate } from '@/lib/finance';
import { paymentMethodLabels } from '@/lib/payments';

export default function SubscriptionsCard({ subscriptions }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base text-brand-blue">Souscriptions récentes (SGO)</CardTitle>
        <Link to="/my-subscriptions">
          <Button variant="ghost" size="sm" className="text-xs">Voir tout</Button>
        </Link>
      </CardHeader>
      <CardContent>
        {subscriptions.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">Aucune souscription enregistrée</p>
        ) : (
          <div className="space-y-3">
            {subscriptions.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded shrink-0 ${s.operation === "SOUSCRIPTION" ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"}`}>
                    {s.operation === "SOUSCRIPTION" ? "SOUS" : "RACH"}
                  </span>
                  <span className="font-medium truncate">{s.fund_name}</span>
                  <span className="text-xs text-muted-foreground shrink-0 hidden sm:inline">{formatXOF(s.amount)}</span>
                  <span className="text-xs text-muted-foreground shrink-0 hidden md:inline">{paymentMethodLabels[s.payment_method] || "—"}</span>
                  <span className="text-xs text-muted-foreground shrink-0 hidden lg:inline">{formatDate(s.settlement_date)}</span>
                </div>
                <StatusBadge status={s.status} />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}