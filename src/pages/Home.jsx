import React, { useState, useEffect, useMemo } from 'react';
import { useRefreshKey } from '@/lib/refreshRegistry';
import { base44 } from '@/api/base44Client';
import { usePortfolio } from '@/hooks/usePortfolio';
import PageHeader from '@/components/layout/PageHeader';
import PageLoader from '@/components/layout/PageLoader';
import PatrimoineHero from '@/components/dashboard/PatrimoineHero';
import CashBalanceCard from '@/components/dashboard/CashBalanceCard';
import QuickActions from '@/components/dashboard/QuickActions';
import PositionsList from '@/components/dashboard/PositionsList';
import OrdersCard from '@/components/dashboard/OrdersCard';
import SubscriptionsCard from '@/components/dashboard/SubscriptionsCard';
import MobileMoneySection from '@/components/wallet/MobileMoneySection';

export default function Home() {
  const { portfolio, positions, loading, refresh } = usePortfolio();
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentSubs, setRecentSubs] = useState([]);
  const refreshKey = useRefreshKey();

  // Une seule vague de requêtes pour les activités récentes
  useEffect(() => {
    let active = true;
    Promise.all([
      base44.entities.Order.filter({}, { sort: "-transmitted_at", limit: 5 }),
      base44.entities.Subscription.filter({}, { sort: "-settlement_date", limit: 5 }),
    ])
      .then(([ordersPage, subsPage]) => {
        if (!active) return;
        setRecentOrders(ordersPage.items);
        setRecentSubs(subsPage.items);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [refreshKey]);

  // Répartition et total recalculés uniquement quand les données changent
  const { sgiPositions, sgoPositions, totals } = useMemo(() => {
    const sgi = positions.filter((p) => p.legal_entity === "SGI");
    const sgo = positions.filter((p) => p.legal_entity === "SGO");
    const sgiValue = sgi.reduce((s, p) => s + (p.valuation || 0), 0);
    const sgoValue = sgo.reduce((s, p) => s + (p.valuation || 0), 0);
    const cash = (portfolio?.sgi_cash_balance || 0) + (portfolio?.sgo_cash_balance || 0);
    return {
      sgiPositions: sgi,
      sgoPositions: sgo,
      totals: { sgiValue, sgoValue, cash, total: sgiValue + sgoValue + cash },
    };
  }, [portfolio, positions]);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-5 sm:space-y-7">
      <PageHeader
        title="Tableau de bord"
        subtitle="Vue consolidée de vos comptes Securities et Asset Management"
        entity="TRANSVERSE"
      />

      <PatrimoineHero
        total={totals.total}
        sgiValue={totals.sgiValue}
        sgoValue={totals.sgoValue}
        cash={totals.cash}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <CashBalanceCard
          entity="SGI"
          label="Solde espèces SGI"
          balance={portfolio?.sgi_cash_balance || 0}
        />
        <CashBalanceCard
          entity="SGO"
          label="Solde espèces SGO"
          balance={portfolio?.sgo_cash_balance || 0}
        />
      </div>

      <QuickActions />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PositionsList
            title="Positions actions"
            entity="SGI"
            positions={sgiPositions}
            emptyText="Aucun titre en portefeuille. Passez un ordre sur la BRVM."
            footerTo="/account"
          />
        </div>
        <div className="lg:col-span-5">
          <PositionsList
            title="Positions OPCVM"
            entity="SGO"
            positions={sgoPositions}
            emptyText="Aucun fonds en portefeuille. Souscrivez depuis le catalogue OPCVM."
            footerTo="/account"
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <OrdersCard orders={recentOrders} />
        <SubscriptionsCard subscriptions={recentSubs} />
      </div>

      <MobileMoneySection portfolio={portfolio} onDone={refresh} />
    </div>
  );
}