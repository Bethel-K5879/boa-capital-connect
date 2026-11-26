import React, { useState, useEffect, useMemo } from 'react';
import { useRefreshKey } from '@/lib/refreshRegistry';
import { base44 } from '@/api/base44Client';
import { loadFunds } from '@/lib/fundCatalog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/layout/PageHeader';
import TransactionList from '@/components/transactions/TransactionList';
import TransactionFilters from '@/components/transactions/TransactionFilters';
import { FUND_TYPES, fundTypeLabels, fromOrder, fromSubscription, fromArbitrage, sortByDateDesc } from '@/lib/transactions';

export default function Transactions() {
  const [recent, setRecent] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [fundTypeByIsin, setFundTypeByIsin] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(FUND_TYPES[0]);
  const refreshKey = useRefreshKey();

  useEffect(() => {
    let active = true;

    async function load() {
      // 1 seul appel de souscriptions (60 lignes) puis regroupement local par type de fonds
      const [ordersPage, subsPage, arbsPage, funds] = await Promise.all([
        base44.entities.Order.filter({}, { sort: "-transmitted_at", limit: 10 }),
        base44.entities.Subscription.filter({}, { sort: "-settlement_date", limit: 60 }),
        base44.entities.Arbitrage.filter({}, { sort: "-created_date", limit: 10 }),
        loadFunds({ force: refreshKey > 0 }),
      ]);
      if (!active) return;

      const subs = subsPage.items;
      setRecent(
        sortByDateDesc([
          ...ordersPage.items.map(fromOrder),
          ...subs.slice(0, 10).map(fromSubscription),
          ...arbsPage.items.map(fromArbitrage),
        ]).slice(0, 10)
      );
      setSubscriptions(subs);
      setFundTypeByIsin(Object.fromEntries(funds.map((f) => [f.isin, f.fund_type])));
    }

    load()
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [refreshKey]);

  const byType = useMemo(() => {
    const grouped = {};
    FUND_TYPES.forEach((type) => {
      grouped[type] = subscriptions
        .filter((s) => fundTypeByIsin[s.fund_isin] === type)
        .slice(0, 10)
        .map(fromSubscription);
    });
    return grouped;
  }, [subscriptions, fundTypeByIsin]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Historique des transactions"
        subtitle="Ordres BRVM, souscriptions et rachats OPCVM, arbitrages — 10 dernières opérations"
        entity="TRANSVERSE"
      />

      {/* 10 dernières transactions, toutes entités confondues */}
      <Card>
        <CardHeader><CardTitle className="text-[0.9375rem] font-semibold text-foreground">10 dernières transactions</CardTitle></CardHeader>
        <CardContent className="p-0">
          <TransactionList items={recent} loading={loading} emptyText="Aucune transaction enregistrée." />
        </CardContent>
      </Card>

      {/* 10 dernières transactions par type de fonds */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[0.9375rem] font-semibold text-foreground">10 dernières transactions par type de fonds</CardTitle>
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