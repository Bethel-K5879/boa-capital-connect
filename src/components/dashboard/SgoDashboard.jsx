import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import DashboardKpi from '@/components/dashboard/DashboardKpi';
import AllocationCard from '@/components/dashboard/AllocationCard';
import PositionsCard from '@/components/dashboard/PositionsCard';
import SubscriptionsCard from '@/components/dashboard/SubscriptionsCard';
import { formatXOF } from '@/lib/finance';
import { Wallet, Landmark, Briefcase, PieChart } from 'lucide-react';

/** Tableau de bord SGO — gestion d'actifs (OPCVM) uniquement. */
export default function SgoDashboard({ portfolio, positions, subscriptions }) {
  const cash = portfolio?.sgo_cash_balance || 0;
  const valuation = positions.reduce((s, p) => s + (p.valuation || 0), 0);

  const allocation = [
    { name: "Espèces SGO", value: cash, color: "hsl(var(--chart-2))" },
    { name: "OPCVM détenus", value: valuation, color: "hsl(var(--chart-4))" },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-gradient-to-r from-brand-green to-brand-green/80 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-bold uppercase tracking-widest text-white/70">SGO</span>
          <span className="h-4 w-px bg-white/30" />
          <span className="font-semibold text-white">Gestion d'actifs OPCVM</span>
        </div>
        <Link to="/funds" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto bg-card text-brand-green hover:bg-card/90">
            <Landmark className="w-4 h-4 mr-2" /> Catalogue OPCVM
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardKpi label="Compte espèces SGO" value={formatXOF(cash)} icon={Wallet} tone="orange" />
        <DashboardKpi label="Valorisation OPCVM" value={formatXOF(valuation)} icon={Landmark} tone="orange" />
        <DashboardKpi label="Total SGO" value={formatXOF(cash + valuation)} icon={Briefcase} tone="orange" />
        <DashboardKpi label="Fonds détenus" value={String(positions.length)} icon={PieChart} tone="muted" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <AllocationCard title="Répartition SGO" data={allocation} emptyText="Aucune position" />
        </div>
        <div className="lg:col-span-2">
          <PositionsCard
            title="Mes fonds"
            positions={positions}
            emptyText="Aucun fonds en portefeuille. Souscrivez depuis le catalogue OPCVM."
            footerTo="/account"
            footerLabel="Voir tout"
          />
        </div>
      </div>

      <SubscriptionsCard subscriptions={subscriptions} />
    </div>
  );
}