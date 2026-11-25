import React from 'react';
import TransactionRow from '@/components/transactions/TransactionRow';
import PageLoader from '@/components/layout/PageLoader';
import EmptyState from '@/components/layout/EmptyState';
import { FileClock } from 'lucide-react';

export default function TransactionList({ items, loading, emptyText }) {
  if (loading) return <PageLoader compact />;

  if (items.length === 0) return <EmptyState icon={FileClock} title={emptyText} />;

  return (
    <div>
      {items.map((tx) => <TransactionRow key={tx.id} tx={tx} />)}
    </div>
  );
}