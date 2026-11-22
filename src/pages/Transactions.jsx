import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import EntityBadge from '@/components/brand/EntityBadge';
import TransactionList from '@/components/transactions/TransactionList';
import TransactionFilters from '@/components/transactions/TransactionFilters';
import { FUND_TYPES, fundTypeLabels, fromOrder, fromSubscription, fromArbitrage, sortByDateDesc } from '@/lib/transactions';

export default function Transactions() {
  const [recent, setRecent] = useState([]);
  const [byType, setByType] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(FUND_TYPES[0]);

  useEffect(() => {
    loadTransactions();
  }, []);

  async function loadTransactions() {
    try {
      const [orders, subs, arbs, funds] = await Promise.all([
        base44.entities.Order.filter({}, { sort: "-transmitted_at", limit: 10 }),
        base44.entities.Subscription.filter({}, { sort: "-settlement_date", limit: 10 }),
        base44.entities.Arbitrage.filter({}, { sort: "-created_date", limit: 10 }),
        base44.entities.Fund.filter({}, { sort: "name", limit: 100 }),
      ]);

      setRecent(
        sortByDateDesc([
          ...orders.items.map(fromOrder),
          ...subs.items.map(fromSubscription),
          ...arbs.items.map(fromArbitrage),
        ]).slice(0, 10)
      );

      const isinsByType = {};
      funds.items.forEach((f) => {
        isinsByType[f.fund_type] = isinsByType[f.fund_type] || [];
        isinsByType[f.fund_type].push(f.isin);
      });

      const typeEntries = await Promise.all(
        FUND_TYPES.map(async (type) => {
          const isins = isinsByType[type] || [];
          if (isins.length === 0) return [type, []];
          const { items } = await base44.entities.Subscription.filter(
            { fund_isin: { $in: isins } },
            { sort: "-settlement_date", limit: 10 }
          );
          return [type, items.map(fromSubscription)];
        })
      );

      setByType(Object.fromEntries(typeEntries));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-blue">Historique des transactions</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Ordres BRVM, souscriptions et rachats OPCVM, arbitrages — 10 dernières opérations
          </p>
        </div>
        <EntityBadge entity="TRANSVERSE" />
      </div>

      {/* 10 dernières transactions, toutes entités confondues */}
      <Card>
        <CardHeader><CardTitle className="text-base text-brand-blue">10 dernières transactions</CardTitle></CardHeader>
        <CardContent className="p-0">
          <TransactionList items={recent} loading={loading} emptyText="Aucune transaction enregistrée." />
        </CardContent>
      </Card>

      {/* 10 dernières transactions par type de fonds */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base text-brand-blue">10 dernières transactions par type de fonds</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="px-4 pt-4">
            <TransactionFilters
              value={filter}
              onChange={setFilter}
              options={FUND_TYPES.map((type) => ({ value: type, label: fundTypeLabels[type] }))}
            />
          </div>
          <div className="mt-3">
            <TransactionList
              items={byType[filter] || []}
              loading={loading}
              emptyText={`Aucune transaction sur les fonds ${fundTypeLabels[filter].toLowerCase()}.`}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}