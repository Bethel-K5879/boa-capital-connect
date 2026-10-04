import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { formatXOF, formatXOFShort, formatPercent } from '@/lib/finance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import EntityBadge from '@/components/brand/EntityBadge';
import Logo from '@/components/brand/Logo';
import SrriBadge from '@/components/brand/SrriBadge';
import { Search, Landmark, TrendingUp, ChevronRight, Filter } from 'lucide-react';

const fundTypeLabels = {
  MONETAIRE: "Monétaire",
  OBLIGATAIRE: "Obligataire",
  ACTIONS: "Actions",
  DIVERSIFIE: "Diversifié",
};

export default function Funds() {
  const navigate = useNavigate();
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  useEffect(() => { loadFunds(); }, []);

  async function loadFunds() {
    try {
      const { items } = await base44.entities.Fund.filter({ is_active: true }, { sort: "name", limit: 100 });
      if (items.length === 0) {
        const seed = [
          { isin: "FCP_EX_MON_01", name: "FCP Horizon Monétaire [EXEMPLE]", fund_type: "MONETAIRE", vl: 10500, vl_date: "2026-10-01", srri: 1, performance_ytd: 3.2, performance_1y: 4.1, performance_3y: 12.5, aum: 15_000_000_000, management_fee: 0.5, subscription_cutoff: "12:00", settlement_delay_days: 1 },
          { isin: "FCP_EX_OBL_01", name: "FCP Obligations UMOA [EXEMPLE]", fund_type: "OBLIGATAIRE", vl: 11200, vl_date: "2026-10-01", srri: 3, performance_ytd: 5.8, performance_1y: 7.2, performance_3y: 18.4, aum: 22_000_000_000, management_fee: 1.0, subscription_cutoff: "12:00", settlement_delay_days: 2 },
          { isin: "FCP_EX_OBL_02", name: "FCP Obligations Court Terme [EXEMPLE]", fund_type: "OBLIGATAIRE", vl: 10800, vl_date: "2026-10-01", srri: 2, performance_ytd: 4.5, performance_1y: 5.9, performance_3y: 15.2, aum: 8_500_000_000, management_fee: 0.8, subscription_cutoff: "12:00", settlement_delay_days: 2 },
          { isin: "FCP_EX_ACT_01", name: "FCP Actions BRVM [EXEMPLE]", fund_type: "ACTIONS", vl: 25000, vl_date: "2026-10-01", srri: 6, performance_ytd: 12.3, performance_1y: 8.7, performance_3y: 22.1, aum: 5_000_000_000, management_fee: 2.0, subscription_cutoff: "11:00", settlement_delay_days: 3 },
          { isin: "FCP_EX_DIV_01", name: "FCP Diversifié UMOA [EXEMPLE]", fund_type: "DIVERSIFIE", vl: 14500, vl_date: "2026-10-01", srri: 4, performance_ytd: 7.1, performance_1y: 9.3, performance_3y: 20.8, aum: 12_000_000_000, management_fee: 1.5, subscription_cutoff: "12:00", settlement_delay_days: 2 },
          { isin: "SICAV_EX_MON_01", name: "SICAV Trésorerie [EXEMPLE]", fund_type: "MONETAIRE", vl: 10200, vl_date: "2026-10-01", srri: 1, performance_ytd: 2.8, performance_1y: 3.5, performance_3y: 10.9, aum: 18_000_000_000, management_fee: 0.4, subscription_cutoff: "13:00", settlement_delay_days: 1 },
        ];
        await base44.entities.Fund.bulkCreate(seed);
        setFunds(seed);
      } else {
        setFunds(items);
      }
    } finally {
      setLoading(false);
    }
  }

  const filtered = funds.filter(f => {
    if (typeFilter !== "ALL" && f.fund_type !== typeFilter) return false;
    if (search && !f.name.toLowerCase().includes(search.toLowerCase()) && !f.isin.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <Logo variant="asset_management" size="sm" />
            <h1 className="text-2xl font-bold text-brand-blue">Catalogue OPCVM</h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">FCP & SICAV — Valeurs liquidatives, performances, profil de risque (SRRI)</p>
        </div>
        <EntityBadge entity="SGO" />
      </div>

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
            <SelectItem value="MONETAIRE">Monétaire</SelectItem>
            <SelectItem value="OBLIGATAIRE">Obligataire</SelectItem>
            <SelectItem value="ACTIONS">Actions</SelectItem>
            <SelectItem value="DIVERSIFIE">Diversifié</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Fund cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((fund) => (
          <Card key={fund.id} className="hover:border-accent/40 hover:shadow-md transition-all cursor-pointer group" onClick={() => navigate(`/funds/${fund.id}`)}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0">
                  <span className="text-[10px] font-mono text-muted-foreground">{fund.isin}</span>
                  <p className="font-semibold text-sm leading-tight mt-0.5">{fund.name}</p>
                </div>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-orange-soft text-accent shrink-0">
                  {fundTypeLabels[fund.fund_type]}
                </span>
              </div>

              <div className="flex items-end justify-between mb-3">
                <div>
                  <p className="text-xs text-muted-foreground">VL ({formatDate(fund.vl_date)})</p>
                  <p className="text-lg font-bold text-brand-blue">{formatXOF(fund.vl)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Perf. YTD</p>
                  <p className={`text-lg font-bold ${fund.performance_ytd >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                    {formatPercent(fund.performance_ytd)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <SrriBadge srri={fund.srri} />
                <span className="text-xs text-muted-foreground">AUM {formatXOFShort(fund.aum)}</span>
              </div>

              <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                <span>Frais: {fund.management_fee}% <span className="text-muted-foreground/60">[À CONFIRMER]</span></span>
                <span className="text-brand-blue font-medium group-hover:underline flex items-center">
                  Détails <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center">
          <Landmark className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun fonds ne correspond à votre recherche.</p>
        </div>
      )}

      <div className="bg-orange-soft/40 border border-accent/20 rounded-lg p-4 text-xs text-muted-foreground">
        ⚠ Les fonds listés (suffixe _EX) sont fictifs, à des fins de démonstration. VL, performances et frais sont des données d'exemple.
        Les valeurs officielles (VL, SRRI, DICI, cut-off, délais de règlement) sont <strong>[À CONFIRMER]</strong> auprès de BOA Capital Asset Management.
      </div>
    </div>
  );
}

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
}