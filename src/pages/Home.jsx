import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { usePortfolio } from '@/hooks/usePortfolio';
import { formatXOF, formatPercent, priceChangePct } from '@/lib/finance';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import EntityBadge from '@/components/brand/EntityBadge';
import StatusBadge from '@/components/brand/StatusBadge';
import {
  TrendingUp, Wallet, Landmark, ArrowLeftRight, ArrowUpRight, ArrowDownRight,
  ShieldCheck, FileClock, ChevronRight, PieChart
} from 'lucide-react';
import { ResponsiveContainer, PieChart as RPie, Pie, Cell, Tooltip, BarChart, Bar, XAxis, ResponsiveContainer as RC } from 'recharts';

export default function Home() {
  const { portfolio, positions, loading } = usePortfolio();
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentSubs, setRecentSubs] = useState([]);

  useEffect(() => {
    base44.entities.Order.filter({}, { sort: "-created_date", limit: 3 })
      .then(({ items }) => setRecentOrders(items)).catch(() => {});
    base44.entities.Subscription.filter({}, { sort: "-created_date", limit: 3 })
      .then(({ items }) => setRecentSubs(items)).catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" />
      </div>
    );
  }

  const sgiValuation = positions.filter(p => p.legal_entity === "SGI").reduce((s, p) => s + (p.valuation || 0), 0);
  const sgoValuation = positions.filter(p => p.legal_entity === "SGO").reduce((s, p) => s + (p.valuation || 0), 0);
  const totalValuation = sgiValuation + sgoValuation;
  const totalCash = (portfolio?.sgi_cash_balance || 0) + (portfolio?.sgo_cash_balance || 0);
  const totalAssets = totalValuation + totalCash;

  const allocationData = [
    { name: "Espèces SGI", value: portfolio?.sgi_cash_balance || 0, color: "hsl(var(--chart-1))" },
    { name: "Espèces SGO", value: portfolio?.sgo_cash_balance || 0, color: "hsl(var(--chart-2))" },
    { name: "Titres (SGI)", value: sgiValuation, color: "hsl(var(--chart-3))" },
    { name: "OPCVM (SGO)", value: sgoValuation, color: "hsl(var(--chart-4))" },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-blue">Tableau de bord</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Vue consolidée de votre portefeuille SGI & SGO
          </p>
        </div>
        <EntityBadge entity="TRANSVERSE" />
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Patrimoine total"
          value={formatXOF(totalAssets)}
          icon={PieChart}
          accent="brand"
        />
        <KpiCard
          label="Valorisation titres"
          value={formatXOF(sgiValuation)}
          sub="Compte-titres SGI"
          icon={TrendingUp}
          entity="SGI"
        />
        <KpiCard
          label="Valorisation OPCVM"
          value={formatXOF(sgoValuation)}
          sub="Fonds SGO"
          icon={Landmark}
          entity="SGO"
        />
        <KpiCard
          label="Liquidités totales"
          value={formatXOF(totalCash)}
          sub="Espèces SGI + SGO"
          icon={Wallet}
          accent="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Allocation chart */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base text-brand-blue">Allocation globale</CardTitle>
          </CardHeader>
          <CardContent>
            {allocationData.length > 0 ? (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <RPie>
                    <Pie data={allocationData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2}>
                      {allocationData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip formatter={(v) => formatXOF(v)} />
                  </RPie>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-sm text-muted-foreground">
                Aucune position
              </div>
            )}
            <div className="space-y-1.5 mt-3">
              {allocationData.map((d) => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                    <span className="text-muted-foreground">{d.name}</span>
                  </div>
                  <span className="font-medium">{formatXOF(d.value)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Positions */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base text-brand-blue">Mes positions</CardTitle>
            <Link to="/account"><Button variant="ghost" size="sm" className="text-xs">Voir tout <ChevronRight className="w-3.5 h-3.5" /></Button></Link>
          </CardHeader>
          <CardContent>
            {positions.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Aucune position. Commencez par passer un ordre ou souscrire à un fonds.
              </div>
            ) : (
              <div className="space-y-2">
                {positions.slice(0, 5).map((pos) => {
                  const pnl = (pos.current_price - pos.average_cost) * pos.quantity;
                  const pnlPct = pos.average_cost ? priceChangePct(pos.current_price, pos.average_cost) : 0;
                  return (
                    <div key={pos.id} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <EntityBadge entity={pos.legal_entity} className="shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{pos.instrument_name}</p>
                          <p className="text-xs text-muted-foreground">{pos.quantity} {pos.instrument_type === "ACTION" ? "titres" : "parts"} · PRU {formatXOF(pos.average_cost)}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold">{formatXOF(pos.valuation)}</p>
                        <p className={`text-xs flex items-center justify-end gap-0.5 ${pnl >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                          {pnl >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {formatPercent(pnlPct)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <QuickAction to="/markets" label="Passer un ordre" icon={TrendingUp} entity="SGI" />
        <QuickAction to="/funds" label="Souscrire à un fonds" icon={Landmark} entity="SGO" />
        <QuickAction to="/arbitrage" label="Arbitrer" icon={ArrowLeftRight} entity="TRANSVERSE" />
        <QuickAction to="/profile" label="Sécurité & KYC" icon={ShieldCheck} entity="TRANSVERSE" />
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base text-brand-blue">Ordres récents (SGI)</CardTitle>
            <Link to="/history"><Button variant="ghost" size="sm" className="text-xs"><FileClock className="w-3.5 h-3.5 mr-1" /> Historique</Button></Link>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">Aucun ordre</p>
            ) : (
              <div className="space-y-2">
                {recentOrders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${o.side === "ACHAT" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>{o.side}</span>
                      <span className="font-medium">{o.instrument_symbol}</span>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base text-brand-blue">Souscriptions récentes (SGO)</CardTitle>
            <Link to="/my-subscriptions"><Button variant="ghost" size="sm" className="text-xs">Voir tout</Button></Link>
          </CardHeader>
          <CardContent>
            {recentSubs.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">Aucune souscription</p>
            ) : (
              <div className="space-y-2">
                {recentSubs.map((s) => (
                  <div key={s.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${s.operation === "SOUSCRIPTION" ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"}`}>{s.operation === "SOUSCRIPTION" ? "SOUS" : "RACH"}</span>
                      <span className="font-medium truncate">{s.fund_name}</span>
                    </div>
                    <StatusBadge status={s.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, icon: Icon, entity, accent }) {
  const iconBg = accent === "orange" ? "bg-orange-soft text-accent" : accent === "brand" ? "bg-brand-blue-soft text-brand-blue" : entity === "SGI" ? "bg-brand-blue-soft text-brand-blue" : "bg-orange-soft text-accent";
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
            <p className="text-xl font-bold mt-1.5 text-foreground">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickAction({ to, label, icon: Icon, entity }) {
  return (
    <Link to={to}>
      <Card className="hover:border-brand-blue/40 hover:shadow-md transition-all cursor-pointer group h-full">
        <CardContent className="p-4 flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${entity === "SGI" ? "bg-brand-blue-soft text-brand-blue" : entity === "SGO" ? "bg-orange-soft text-accent" : "bg-muted text-muted-foreground"}`}>
            <Icon className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium flex-1">{label}</span>
          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-brand-blue transition-colors" />
        </CardContent>
      </Card>
    </Link>
  );
}