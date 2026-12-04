import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadSecurities } from '@/lib/securities';
import { formatXOF, formatPercent, priceChangePct } from '@/lib/finance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PageHeader from '@/components/layout/PageHeader';
import PageLoader from '@/components/layout/PageLoader';
import Logo from '@/components/brand/Logo';
import OrderDialog from '@/components/markets/OrderDialog';
import SecurityMobileList from '@/components/markets/SecurityMobileList';
import BondsList from '@/components/markets/BondsList';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRefreshKey } from '@/lib/refreshRegistry';
import { Search, ArrowUpRight, ArrowDownRight, Minus, RefreshCw } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function Markets() {
  const navigate = useNavigate();
  const [securities, setSecurities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("all");
  const [sector, setSector] = useState("all");
  const [selected, setSelected] = useState(null);
  const [type, setType] = useState("ACTION");

  // Cotations partagées avec la fiche titre : cache 60 s, une seule requête réseau
  const refreshKey = useRefreshKey();
  const [syncing, setSyncing] = useState(false);
  const [syncedAt, setSyncedAt] = useState(null);

  // Synchronise les cours réels depuis la BRVM, puis recharge la liste
  const syncQuotes = async () => {
    setSyncing(true);
    try {
      const { data } = await base44.functions.invoke('syncMarketQuotes', {});
      if (data?.updatedAt) setSyncedAt(data.updatedAt);
    } catch {
      // BRVM injoignable : les derniers cours connus restent affichés
    }
    const list = await loadSecurities({ force: true }).catch(() => []);
    setSecurities(list);
    setSyncing(false);
    setLoading(false);
  };

  useEffect(() => {
    syncQuotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  // Rafraîchissement automatique aligné sur la BRVM (différé 15 min)
  useEffect(() => {
    const id = setInterval(async () => {
      try {
        const { data } = await base44.functions.invoke('syncMarketQuotes', {});
        if (data?.updatedAt) setSyncedAt(data.updatedAt);
        const list = await loadSecurities({ force: true });
        setSecurities(list);
      } catch {
        // silencieux : on réessaiera au prochain cycle
      }
    }, 60000);
    return () => clearInterval(id);
  }, []);

  const typed = useMemo(
    () => securities.filter((s) => (s.security_type || "ACTION") === type),
    [securities, type]
  );
  const countries = useMemo(
    () => [...new Set(typed.map((s) => s.country).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr")),
    [typed]
  );
  const sectors = useMemo(
    () => [...new Set(typed.map((s) => s.sector).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr")),
    [typed]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return typed.filter((s) => {
      const matchSearch = !q || s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q);
      const matchCountry = country === "all" || s.country === country;
      const matchSector = sector === "all" || s.sector === sector;
      return matchSearch && matchCountry && matchSector;
    });
  }, [typed, search, country, sector]);

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <PageHeader
        logo={<Logo variant="securities" size="sm" />}
        title="SGI"
        subtitle={type === "ACTION"
          ? "Cotations · Devise XOF — touchez un titre pour consulter son cours"
          : "Marché obligataire · cours du jour en valeur et coupon couru"}
        entity="SGI"
        actions={
          <div className="inline-flex rounded-[10px] border border-border bg-card p-1" role="tablist" aria-label="Compartiment de marché">
            {[{ value: "ACTION", label: "Actions" }, { value: "OBLIGATION", label: "Obligations" }].map((t) => (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={type === t.value}
                onClick={() => { setType(t.value); setCountry("all"); setSector("all"); }}
                className={cn(
                  "rounded-[8px] px-3.5 py-1.5 text-xs font-medium transition-colors",
                  type === t.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un titre (symbole ou nom)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        {type === "ACTION" && (
        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
          <Select value={country} onValueChange={setCountry}>
            <SelectTrigger className="sm:w-48" aria-label="Filtrer par pays">
              <SelectValue placeholder="Pays" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les pays</SelectItem>
              {countries.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sector} onValueChange={setSector}>
            <SelectTrigger className="sm:w-56" aria-label="Filtrer par secteur">
              <SelectValue placeholder="Secteur" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les secteurs</SelectItem>
              {sectors.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-[0.9375rem] font-semibold text-foreground">
              {type === "ACTION" ? `Liste des instruments (${filtered.length})` : `Obligations cotées (${filtered.length})`}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {type === "OBLIGATION" && (
              filtered.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-muted-foreground">Aucune obligation disponible pour le moment.</p>
              ) : (
                <BondsList bonds={filtered} />
              )
            )}
            {type === "ACTION" && (
            <SecurityMobileList
              securities={filtered}
              onOpen={(s) => navigate(`/securities/${s.symbol}`)}
              onTrade={setSelected}
            />
            )}
            {type === "ACTION" && (
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/60 text-[0.6875rem] uppercase tracking-[0.06em] text-muted-foreground">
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
                        key={s.id || s.symbol}
                        onClick={() => navigate(`/securities/${s.symbol}`)}
                        className="cursor-pointer border-b border-border/70 transition-colors hover:bg-muted/50"
                      >
                        <td className="px-4 py-3">
                          <p className="text-sm font-semibold text-brand-blue">{s.symbol}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[200px]">{s.name}</p>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <span className="text-xs text-muted-foreground">{s.sector}</span>
                          {s.country && <p className="text-[11px] text-muted-foreground/80">{s.country}</p>}
                        </td>
                        <td className="tnum px-4 py-3 text-right font-medium">{formatXOF(s.last_price)}</td>
                        <td className="px-4 py-3 text-right">
                          <span className={`tnum inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${up ? "bg-brand-green-soft text-brand-green-text" : down ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>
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
            )}
          </CardContent>
        </Card>

        {/* Info panel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-[0.9375rem] font-semibold text-foreground">Informations marché</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-xl bg-muted p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Mode de cotation</p>
              <p className="text-sm">Différé 15 min · source brvm.org</p>
            </div>
            {type === "OBLIGATION" && (
              <div className="rounded-xl bg-muted p-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Marché obligataire</p>
                <p className="text-sm">Cours du jour en valeur et coupon couru — source brvm.org.</p>
              </div>
            )}
            <div className="rounded-xl bg-muted p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Synchronisation</p>
              <p className="text-sm">
                {syncedAt
                  ? `Cours mis à jour à ${new Date(syncedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`
                  : "En attente de la BRVM"}
              </p>
              <Button size="sm" variant="outline" className="mt-2 w-full" onClick={syncQuotes} disabled={syncing}>
                <RefreshCw className={syncing ? "animate-spin" : ""} />
                {syncing ? "Synchronisation…" : "Actualiser les cours"}
              </Button>
            </div>
            <div className="rounded-xl bg-muted p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Place</p>
              <p className="text-sm">BRVM · DC/BR · Devise XOF</p>
            </div>
            <div className="rounded-xl bg-muted p-3">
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