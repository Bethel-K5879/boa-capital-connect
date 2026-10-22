import React from 'react';
import TransactionRow from '@/components/transactions/TransactionRow';
import { FileClock } from 'lucide-react';

export default function TransactionList({ items, loading, emptyText }) {
  if (loading) {
    return (
      <div className="py-10 text-center">
        <div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-12 text-center">
        <FileClock className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      </div>
    );
  }

  return (
    <div>
      {items.map((tx) => <TransactionRow key={tx.id} tx={tx} />)}
    </div>
  );
}