import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { usePortfolio } from '@/hooks/usePortfolio';
import { formatXOF } from '@/lib/finance';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import EntityBadge from '@/components/brand/EntityBadge';
import SgiDashboard from '@/components/dashboard/SgiDashboard';
import SgoDashboard from '@/components/dashboard/SgoDashboard';
import { ArrowLeftRight, ShieldCheck, ChevronRight } from 'lucide-react';

export default function Home() {
  const { portfolio, positions, loading } = usePortfolio();
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentSubs, setRecentSubs] = useState([]);

  useEffect(() => {
    base44.entities.Order.filter({}, { sort: "-transmitted_at", limit: 5 })
      .then(({ items }) => setRecentOrders(items)).catch(() => {});
    base44.entities.Subscription.filter({}, { sort: "-settlement_date", limit: 5 })
      .then(({ items }) => setRecentSubs(items)).catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" />
      </div>
    );
  }

  const sgiPositions = positions.filter((p) => p.legal_entity === "SGI");
  const sgoPositions = positions.filter((p) => p.legal_entity === "SGO");
  const totalAssets =
    (portfolio?.sgi_cash_balance || 0) +
    (portfolio?.sgo_cash_balance || 0) +
    sgiPositions.reduce((s, p) => s + (p.valuation || 0), 0) +
    sgoPositions.reduce((s, p) => s + (p.valuation || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-blue">Tableau de bord</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Patrimoine total : <span className="font-semibold text-foreground">{formatXOF(totalAssets)}</span>
          </p>
        </div>
        <EntityBadge entity="TRANSVERSE" />
      </div>

      <Tabs defaultValue="sgi">
        <TabsList className="bg-muted">
          <TabsTrigger value="sgi">SGI</TabsTrigger>
          <TabsTrigger value="sgo">SGO</TabsTrigger>
        </TabsList>
        <TabsContent value="sgi" className="mt-6">
          <SgiDashboard portfolio={portfolio} positions={sgiPositions} orders={recentOrders} />
        </TabsContent>
        <TabsContent value="sgo" className="mt-6">
          <SgoDashboard portfolio={portfolio} positions={sgoPositions} subscriptions={recentSubs} />
        </TabsContent>
      </Tabs>

      {/* Actions transverses */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <QuickAction to="/arbitrage" label="Passerelle d'arbitrage SGI ↔ SGO" icon={ArrowLeftRight} />
        <QuickAction to="/profile" label="Sécurité, PIN & KYC" icon={ShieldCheck} />
      </div>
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