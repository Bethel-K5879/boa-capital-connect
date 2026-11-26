import React from 'react';
import EntityBadge from '@/components/brand/EntityBadge';
import StatusBadge from '@/components/brand/StatusBadge';
import { formatXOF, formatDate } from '@/lib/finance';
import { hasTime } from '@/lib/transactions';

export default function TransactionRow({ tx }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-muted/40">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="shrink-0 rounded-full bg-brand-blue-soft px-2 py-0.5 text-xs md:text-[10px] font-semibold text-brand-blue">
            {tx.kind}
          </span>
          <p className="truncate text-sm font-medium">{tx.title}</p>
          <EntityBadge entity={tx.legal_entity} />
        </div>
        <p className="mt-1 truncate text-xs text-muted-foreground">{tx.subtitle}</p>
        <p className="tnum mt-0.5 text-xs md:text-[10px] text-muted-foreground/70">
          {formatDate(tx.date, hasTime(tx.date))}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="tnum text-sm font-semibold">{formatXOF(tx.amount)}</p>
        <StatusBadge status={tx.status} className="mt-1" />
      </div>
    </div>
  );
}