import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { usePortfolio } from '@/hooks/usePortfolio';
import { formatXOF } from '@/lib/finance';
import { Card, CardContent } from '@/components/ui/card';
import PageHeader from '@/components/layout/PageHeader';
import PageLoader from '@/components/layout/PageLoader';
import SgiDashboard from '@/components/dashboard/SgiDashboard';
import SgoDashboard from '@/components/dashboard/SgoDashboard';
import MobileMoneySection from '@/components/wallet/MobileMoneySection';
import { ArrowLeftRight, ShieldCheck, ChevronRight } from 'lucide-react';

export default function Home() {
  const { portfolio, positions, loading, refresh } = usePortfolio();
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentSubs, setRecentSubs] = useState([]);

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
  }, []);

  // Répartition et total recalculés uniquement quand les données changent
  const { sgiPositions, sgoPositions, totalAssets } = useMemo(() => {
    const sgi = positions.filter((p) => p.legal_entity === "SGI");
    const sgo = positions.filter((p) => p.legal_entity === "SGO");
    const total =
      (portfolio?.sgi_cash_balance || 0) +
      (portfolio?.sgo_cash_balance || 0) +
      sgi.reduce((s, p) => s + (p.valuation || 0), 0) +
      sgo.reduce((s, p) => s + (p.valuation || 0), 0);
    return { sgiPositions: sgi, sgoPositions: sgo, totalAssets: total };
  }, [portfolio, positions]);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tableau de bord"
        subtitle={<>Patrimoine total : <span className="font-semibold text-foreground">{formatXOF(totalAssets)}</span></>}
        entity="TRANSVERSE"
      />

      <div className="space-y-6">
        <SgiDashboard portfolio={portfolio} positions={sgiPositions} orders={recentOrders} />
        <SgoDashboard portfolio={portfolio} positions={sgoPositions} subscriptions={recentSubs} />
      </div>

      {/* Actions transverses */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <QuickAction to="/arbitrage" label="Passerelle d'arbitrage SGI ↔ SGO" icon={ArrowLeftRight} />
        <QuickAction to="/profile" label="Sécurité, PIN & KYC" icon={ShieldCheck} />
      </div>

      {/* Dépôts & retraits Mobile Money */}
      <MobileMoneySection portfolio={portfolio} onDone={refresh} />
    </div>
  );
}

function QuickAction({ to, label, icon: Icon }) {
  return (
    <Link to={to}>
      <Card className="hover:border-brand-blue/40 hover:shadow-md transition-all cursor-pointer group h-full">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-muted text-muted-foreground">
            <Icon className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium flex-1">{label}</span>
          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-brand-blue transition-colors" />
        </CardContent>
      </Card>
    </Link>
  );
}