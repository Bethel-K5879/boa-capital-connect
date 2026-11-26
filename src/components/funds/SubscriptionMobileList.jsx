import React from 'react';
import { formatXOF, formatDate } from '@/lib/finance';
import StatusBadge from '@/components/brand/StatusBadge';

/** Opérations OPCVM en lignes empilées (mobile, < sm) : même contenu que le tableau. */
export default function SubscriptionMobileList({ subs }) {
  return (
    <ul className="divide-y divide-border/70 sm:hidden">
      {subs.map((s) => (
        <li key={s.id} className="space-y-1.5 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${s.operation === "SOUSCRIPTION" ? "bg-brand-teal-soft text-brand-teal" : "bg-orange-soft text-orange"}`}>
              {s.operation === "SOUSCRIPTION" ? "Souscription" : "Rachat"}
            </span>
            <StatusBadge status={s.status} />
          </div>
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{s.fund_name}</p>
              <p className="text-xs text-muted-foreground">{formatDate(s.created_date, true)}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="tnum text-sm font-semibold">{formatXOF(s.amount)}</p>
              <p className="tnum text-xs text-muted-foreground">
                {s.shares?.toFixed(4) || "—"} parts · règl. {formatDate(s.settlement_date)}
              </p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}