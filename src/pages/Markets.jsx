import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { formatXOF, formatPercent, priceChangePct } from '@/lib/finance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import EntityBadge from '@/components/brand/EntityBadge';
import Logo from '@/components/brand/Logo';
import OrderDialog from '@/components/markets/OrderDialog';
import { Search, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

export default function Markets() {
  const navigate = useNavigate();
  const [securities, setSecurities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => { loadSecurities(); }, []);

  async function loadSecurities() {
    try {
      const { items } = await base44.entities.Security.filter({ is_active: true }, { sort: "symbol", limit: 100 });
      if (items.length === 0) {
        // Seed with fictional data
        const seed = [
          { symbol: "ETITC_EX", name: "Établissement Titre Commerce [EXEMPLE]", sector: "Commerce", last_price: 12500, previous_close: 12200, day_high: 12700, day_low: 12100, volume: 45000 },
          { symbol: "SBBC_EX", name: "Société Banque Commerce [EXEMPLE]", sector: "Banque", last_price: 8900, previous_close: 9100, day_high: 9150, day_low: 8800, volume: 120000 },
          { symbol: "CIEC_EX", name: "Compagnie Énergie Cotée [EXEMPLE]", sector: "Énergie", last_price: 3400, previous_close: 3350, day_high: 3450, day_low: 3320, volume: 78000 },
          { symbol: "AGRO_EX", name: "Groupe Agro-industriel [EXEMPLE]", sector: "Agro-industrie", last_price: 6700, previous_close: 6700, day_high: 6750, day_low: 6650, volume: 23000 },
          { symbol: "TELCO_EX", name: "Télécommunications Cotées [EXEMPLE]", sector: "Télécoms", last_price: 15600, previous_close: 14800, day_high: 15800, day_low: 14700, volume: 95000 },
          { symbol: "IMMO_EX", name: "Foncière Immobilière [EXEMPLE]", sector: "Immobilier", last_price: 22000, previous_close: 22100, day_high: 22300, day_low: 21900, volume: 12000 },
          { symbol: "TRANS_EX", name: "Transport & Logistique [EXEMPLE]", sector: "Transport", last_price: 5400, previous_close: 5300, day_high: 5450, day_low: 5280, volume: 34000 },
          { symbol: "PHARMA_EX", name: "Industrie Pharmaceutique [EXEMPLE]", sector: "Santé", last_price: 18900, previous_close: 18600, day_high: 19000, day_low: 18500, volume: 18000 },
        ];
        await base44.entities.Security.bulkCreate(seed);
        setSecurities(seed);
      } else {
        setSecurities(items);
      }
    } finally {
      setLoading(false);
    }
  }

  const filtered = securities.filter(s =>
    !search || s.symbol.toLowerCase().includes(search.toLowerCase()) || s.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <Logo variant="securities" size="sm" />
            <h1 className="text-2xl font-bold text-brand-blue">SGI</h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Cotations · Devise XOF — touchez un titre pour consulter son cours
          </p>
        </div>
        <EntityBadge entity="SGI" />
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Rechercher un titre (symbole ou nom)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 max-w-md"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base text-brand-blue">Liste des instruments</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                    <th className="text-left font-medium px-4 py-2.5">Symbole</th>
                    <th className="text-left font-medium px-4 py-2.5 hidden sm:table-cell">Secteur</th>
                    <th className="text-right font-medium px-4 py-2.5">Dernier</th>
                    <th className="text-right font-medium px-4 py-2.5">Var.</th>
                    <th className="text-right font-medium px-4 py-2.5 hidden md:table-cell">Volume</th>
                    <th className="px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => {
                    const change = priceChangePct(s.last_price, s.previous_close);
                    const up = change > 0, down = change < 0;
                    return (
                      <tr
                        key={s.id}
                        onClick={() => navigate(`/securities/${s.symbol}`)}
                        className="border-b border-border/60 hover:bg-muted/40 transition-colors cursor-pointer"
                      >
                        <td className="px-4 py-3">
                          <p className="font-semibold text-foreground">{s.symbol}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[200px]">{s.name}</p>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <span className="text-xs text-muted-foreground">{s.sector}</span>
                        </td>
                        <td className="px-4 py-3 text-right font-medium">{formatXOF(s.last_price)}</td>
                        <td className="px-4 py-3 text-right">
                          <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${up ? "text-emerald-600" : down ? "text-red-600" : "text-muted-foreground"}`}>
                            {up ? <ArrowUpRight className="w-3 h-3" /> : down ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                            {formatPercent(change)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-muted-foreground hidden md:table-cell">{s.volume?.toLocaleString("fr-FR")}</td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => { e.stopPropagation(); setSelected(s); }}
                          >
                            Négocier
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Info panel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-brand-blue">Informations marché</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Mode de cotation</p>
              <p className="text-sm">Différé</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Place</p>
              <p className="text-sm">BRVM · DC/BR · Devise XOF</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Types d'ordres</p>
              <p className="text-sm">Marché, Limite, À seuil, À plage</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {selected && (
        <OrderDialog security={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}