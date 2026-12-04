import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '@/components/brand/StatusBadge';
import EntityBadge from '@/components/brand/EntityBadge';
import { formatXOF, formatDate } from '@/lib/finance';
import { paymentMethodLabels } from '@/lib/payments';
import { cn } from '@/lib/utils';

export default function SubscriptionsCard({ subscriptions }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="truncate text-[0.9375rem] font-semibold">Souscriptions récentes</h3>
          <EntityBadge entity="SGO" />
        </div>
        <Link to="/account?tab=souscriptions" className="shrink-0 text-xs font-medium text-brand-blue hover:underline">
          Tout voir
        </Link>
      </div>

      {subscriptions.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 border-t border-border/70 px-6 py-12 text-center">
          <p className="text-sm font-medium">Aucune souscription</p>
          <p className="text-xs text-muted-foreground">Vos opérations OPCVM apparaîtront ici.</p>
        </div>
      ) : (
        <div className="divide-y divide-border/70 border-t border-border/70">
          {subscriptions.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-xs md:text-[10px] font-semibold",
                    s.operation === "SOUSCRIPTION"
                      ? "bg-brand-teal-soft text-brand-teal"
                      : "bg-orange-soft text-orange"
                  )}
                >
                  {s.operation === "SOUSCRIPTION" ? "SOUS" : "RACH"}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{s.fund_name}</p>
                  <p className="tnum truncate text-[11px] text-muted-foreground">
                    {formatXOF(s.amount)} · {paymentMethodLabels[s.payment_method] || "—"} ·{" "}
                    {formatDate(s.settlement_date)}
                  </p>
                </div>
              </div>
              <StatusBadge status={s.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}