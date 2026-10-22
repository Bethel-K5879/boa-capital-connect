import React from 'react';
import EntityBadge from '@/components/brand/EntityBadge';
import StatusBadge from '@/components/brand/StatusBadge';
import { formatXOF, formatDate } from '@/lib/finance';
import { hasTime } from '@/lib/transactions';

export default function TransactionRow({ tx }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 border-b border-border/60 last:border-0 hover:bg-muted/40 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold px-2 py-0.5 rounded bg-brand-blue-soft text-brand-blue shrink-0">{tx.kind}</span>
          <p className="text-sm font-medium truncate">{tx.title}</p>
          <EntityBadge entity={tx.legal_entity} className="!px-1.5 !py-0 !text-[10px]" />
        </div>
        <p className="text-xs text-muted-foreground mt-1 truncate">{tx.subtitle}</p>
        <p className="text-[10px] text-muted-foreground/70 mt-0.5 font-mono">{formatDate(tx.date, hasTime(tx.date))}</p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-semibold">{formatXOF(tx.amount)}</p>
        <StatusBadge status={tx.status} className="mt-1" />
      </div>
    </div>
  );
}