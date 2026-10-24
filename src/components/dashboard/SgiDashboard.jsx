import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import EntityBadge from '@/components/brand/EntityBadge';
import DashboardKpi from '@/components/dashboard/DashboardKpi';
import AllocationCard from '@/components/dashboard/AllocationCard';
import PositionsCard from '@/components/dashboard/PositionsCard';
import OrdersCard from '@/components/dashboard/OrdersCard';
import { formatXOF } from '@/lib/finance';
import { Wallet, TrendingUp, Briefcase, Coins } from 'lucide-react';

/** Tableau de bord SGI — compte-titres BRVM uniquement. */
export default function SgiDashboard({ portfolio, positions, orders }) {
  const cash = portfolio?.sgi_cash_balance || 0;
  const valuation = positions.reduce((s, p) => s + (p.valuation || 0), 0);
  const pnl = positions.reduce((s, p) => s + ((p.current_price - p.average_cost) * p.quantity), 0);

  const allocation = [
    { name: "Espèces SGI", value: cash, color: "hsl(var(--chart-1))" },
    { name: "Titres cotés", value: valuation, color: "hsl(var(--chart-3))" },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-brand-blue">Compte-titres BRVM</span>
          <EntityBadge entity="SGI" />
        </div>
        <Link to="/markets" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto bg-brand-blue hover:bg-brand-blue-deep">
            <TrendingUp className="w-4 h-4 mr-2" /> Passer un ordre
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardKpi label="Compte espèces SGI" value={formatXOF(cash)} icon={Wallet} tone="blue" />
        <DashboardKpi label="Valorisation titres" value={formatXOF(valuation)} sub={`${positions.length} ligne(s)`} icon={TrendingUp} tone="blue" />
        <DashboardKpi label="Total SGI" value={formatXOF(cash + valuation)} icon={Briefcase} tone="blue" />
        <DashboardKpi label="+/- value latente" value={formatXOF(pnl)} icon={Coins} tone={pnl >= 0 ? "green" : "orange"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <AllocationCard title="Répartition SGI" data={allocation} emptyText="Aucune position" />
        </div>
        <div className="lg:col-span-2">
          <PositionsCard
            title="Mes titres"
            positions={positions}
            emptyText="Aucun titre en portefeuille. Passez un ordre sur la BRVM."
            footerTo="/account"
            footerLabel="Voir tout"
          />
        </div>
      </div>

      <OrdersCard orders={orders} />
    </div>
  );
}