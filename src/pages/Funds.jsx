import React, { useState, useEffect, useMemo } from 'react';
import { useRefreshKey } from '@/lib/refreshRegistry';
import { useNavigate } from 'react-router-dom';
import { formatXOF, formatXOFShort, formatPercent, formatDate } from '@/lib/finance';
import { loadFunds, FUND_TYPE_LABELS, VL_FREQUENCY_LABELS, SHARE_CLASS_LABELS } from '@/lib/fundCatalog';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/layout/PageHeader';
import PageLoader from '@/components/layout/PageLoader';
import EmptyState from '@/components/layout/EmptyState';
import Logo from '@/components/brand/Logo';
import SrriBadge from '@/components/brand/SrriBadge';
import { Search, Landmark, ChevronRight, Filter } from 'lucide-react';

export default function Funds() {
  const navigate = useNavigate();
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const refreshKey = useRefreshKey();
  useEffect(() => {
    loadFunds({ force: refreshKey > 0 })
      .then(setFunds)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return funds.filter((f) => {
      if (typeFilter !== "ALL" && f.fund_type !== typeFilter) return false;
      if (!q) return true;
      return f.name.toLowerCase().includes(q) || f.isin.toLowerCase().includes(q);
    });
  }, [funds, search, typeFilter]);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <PageHeader
        logo={<Logo variant="asset_management" size="sm" />}
        title="SGO"
        subtitle="FCP & SICAV — Valeurs liquidatives, performances, profil de risque (SRRI)"
        entity="SGO"
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Rechercher un fonds..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="sm:w-48"><Filter className="w-3.5 h-3.5 mr-1.5" /><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous les types</SelectItem>
            {Object.entries(FUND_TYPE_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="text-xs text-muted-foreground -mt-2">
        {filtered.length} fonds {typeFilter === "ALL" ? "disponibles" : `en ${FUND_TYPE_LABELS[typeFilter].toLowerCase()}`}
      </p>

      {/* Fund cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((fund) => (
          <Card key={fund.id || fund.isin} className="group cursor-pointer transition-all hover:-translate-y-0.5 hover:border-brand-teal/40 hover:shadow-card" onClick={() => fund.id && navigate(`/funds/${fund.id}`)}>
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-start justify-between mb-3 gap-2">
                <div className="min-w-0">
                  <span className="text-xs md:text-[10px] font-mono text-muted-foreground">{fund.isin}</span>
                  <p className="font-semibold text-sm leading-tight mt-0.5">{fund.name}</p>
                </div>
                <span className="text-xs md:text-[10px] font-medium px-2 py-0.5 rounded-full bg-orange-soft text-accent shrink-0">
                  {FUND_TYPE_LABELS[fund.fund_type] || fund.fund_type}
                </span>
              </div>

              <div className="flex items-end justify-between mb-3 gap-2">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground truncate">
                    VL ({formatDate(fund.vl_date)}){fund.vl_frequency ? ` · ${VL_FREQUENCY_LABELS[fund.vl_frequency] || fund.vl_frequency}` : ""}
                  </p>
                  <p className="amount mt-0.5 text-xl">{formatXOF(fund.vl)}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-muted-foreground">Perf. YTD</p>
                  <p className={`amount text-xl ${fund.performance_ytd >= 0 ? "text-brand-green-text" : "text-destructive"}`}>
                    {formatPercent(fund.performance_ytd)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <SrriBadge srri={fund.srri} />
                <span className="tnum text-xs text-muted-foreground">AUM {formatXOFShort(fund.aum)}</span>
              </div>

              {fund.share_class && (
                <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                  <span>Horizon {fund.horizon_years} ans</span>
                  <span>{SHARE_CLASS_LABELS[fund.share_class]}</span>
                </div>
              )}

              <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                <span>Frais courants: {fund.management_fee}%</span>
                <span className="text-brand-blue font-medium group-hover:underline flex items-center">
                  Détails <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <EmptyState icon={Landmark} title="Aucun fonds ne correspond à votre recherche." hint="Ajustez le type de fonds ou le texte recherché." />
      )}
    </div>
  );
}