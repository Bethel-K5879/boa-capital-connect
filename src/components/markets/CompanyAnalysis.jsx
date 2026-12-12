import React, { useMemo, useState } from 'react';
import { useCompanyData } from '@/lib/companyData';
import { technicalSeries, downsample, rsiReading, fundamentalRatios } from '@/lib/indicators';
import { formatXOF, formatPercent } from '@/lib/finance';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import CompanyDataImportDialog from './CompanyDataImportDialog';
import { ResponsiveContainer, ComposedChart, LineChart, BarChart, Bar, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import { ExternalLink, FileText, Upload, DatabaseZap } from 'lucide-react';
import { cn } from '@/lib/utils';

const BRVM_REPORTS_URL = "https://www.brvm.org/fr/rapports-societes-cotees";
const RANGES = [
  { key: "1M", label: "1 mois", days: 31 },
  { key: "6M", label: "6 mois", days: 183 },
  { key: "1A", label: "1 an", days: 366 },
  { key: "5A", label: "5 ans", days: 1830 },
  { key: "MAX", label: "2016 – 2026", days: null },
];
const DOC_LABELS = {
  RAPPORT_ANNUEL: "Rapports annuels",
  ETATS_FINANCIERS: "États financiers",
  RAPPORT_SEMESTRIEL: "Rapports semestriels",
  RAPPORT_TRIMESTRIEL: "Rapports trimestriels",
  AUTRE: "Autres publications",
};
const frDate = (iso) => (iso ? iso.split("-").reverse().join("/") : "—");
const fmt = (v, d = 2) => (v == null || !Number.isFinite(v) ? "—" : v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }));
const fmtInt = (v) => (v == null ? "—" : Math.round(v).toLocaleString("fr-FR"));

/**
 * Analyse d'une société cotée : graphique 2016-2026 et indicateurs techniques, dividendes versés,
 * ratios fondamentaux, publications officielles. Les données sont celles importées par l'administrateur :
 * rien n'est estimé ni complété automatiquement.
 */
export default function CompanyAnalysis({ security }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [reloadKey, setReloadKey] = useState(0);
  const [showImport, setShowImport] = useState(false);
  const { loading, error, data } = useCompanyData(security.symbol, reloadKey);

  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[0.9375rem] font-semibold">Analyse de la société</h2>
            <p className="text-xs text-muted-foreground">Cours, dividendes et publications · {security.symbol}</p>
          </div>
          {isAdmin && (
            <Button variant="outline" size="sm" onClick={() => setShowImport(true)}>
              <Upload className="mr-1.5 h-3.5 w-3.5" /> Importer des données
            </Button>
          )}
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-muted-foreground">Chargement des données…</div>
        ) : error ? (
          <div className="py-10 text-center text-sm text-muted-foreground">{error}</div>
        ) : (
          <Tabs defaultValue="technique">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4">
              <TabsTrigger value="technique">Graphique & technique</TabsTrigger>
              <TabsTrigger value="dividendes">Dividendes</TabsTrigger>
              <TabsTrigger value="fondamental">Fondamental</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>
            <TabsContent value="technique" className="mt-4"><TechnicalPanel prices={data.prices} isAdmin={isAdmin} /></TabsContent>
            <TabsContent value="dividendes" className="mt-4"><DividendsPanel dividends={data.dividends} price={security.last_price} isAdmin={isAdmin} /></TabsContent>
            <TabsContent value="fondamental" className="mt-4"><FundamentalPanel financials={data.financials} dividends={data.dividends} price={security.last_price} isAdmin={isAdmin} /></TabsContent>
            <TabsContent value="documents" className="mt-4"><DocumentsPanel documents={data.documents} /></TabsContent>
          </Tabs>
        )}
      </CardContent>
      {showImport && (
        <CompanyDataImportDialog symbol={security.symbol} onClose={() => setShowImport(false)} onImported={() => setReloadKey((k) => k + 1)} />
      )}
    </Card>
  );
}

function NoData({ what, isAdmin }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-10 text-center">
      <DatabaseZap className="h-6 w-6 text-muted-foreground" />
      <p className="text-sm font-medium">{what} : données non disponibles</p>
      <p className="max-w-sm text-xs text-muted-foreground">
        {isAdmin
          ? "Utilisez « Importer des données » pour charger un fichier CSV pour cette société."
          : "Ces informations seront affichées dès qu'elles auront été publiées sur la plateforme."}
      </p>
    </div>
  );
}

function Stat({ label, value, sub, valueClass }) {
  return (
    <div className="rounded-lg bg-muted/50 p-3">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn("tnum mt-1 text-sm font-semibold", valueClass)}>{value}</p>
      {sub && <p className="mt-0.5 text-[11px] text-muted-foreground">{sub}</p>}
    </div>
  );
}

function TechnicalPanel({ prices, isAdmin }) {
  const [range, setRange] = useState("1A");
  const { points, summary } = useMemo(() => technicalSeries(prices), [prices]);

  const shown = useMemo(() => {
    const def = RANGES.find((r) => r.key === range);
    if (!points.length || !def?.days) return downsample(points);
    const from = new Date(points[points.length - 1].date);
    from.setUTCDate(from.getUTCDate() - def.days);
    const iso = from.toISOString().slice(0, 10);
    return downsample(points.filter((p) => p.date >= iso));
  }, [points, range]);

  if (!summary) return <NoData what="Historique des cours" isAdmin={isAdmin} />;
  const { last } = summary;
  const rel = (v) => (v == null ? "—" : last.close >= v ? "Cours au-dessus" : "Cours en dessous");
  const axisDate = (d) => { const [y, m] = d.split("-"); return range === "1M" || range === "6M" ? `${d.slice(8)}/${m}` : `${m}/${y.slice(2)}`; };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Période du graphique">
        {RANGES.map((r) => (
          <button
            key={r.key}
            type="button"
            role="tab"
            aria-selected={range === r.key}
            onClick={() => setRange(r.key)}
            className={cn("rounded-md border px-3 py-1 text-xs font-medium transition-colors", range === r.key ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground")}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={shown} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tickFormatter={axisDate} tick={{ fontSize: 11 }} minTickGap={32} />
            <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11 }} width={56} tickFormatter={fmtInt} />
            <Tooltip
              formatter={(v, name) => [v == null ? "—" : `${fmtInt(v)} XOF`, name]}
              labelFormatter={frDate}
              contentStyle={{ fontSize: 12, borderRadius: 8 }}
            />
            <Line type="monotone" dataKey="close" name="Cours" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="ma20" name="MM 20" stroke="#F59E0B" strokeWidth={1.25} dot={false} isAnimationActive={false} connectNulls />
            <Line type="monotone" dataKey="ma50" name="MM 50" stroke="#10B981" strokeWidth={1.25} dot={false} isAnimationActive={false} connectNulls />
            <Line type="monotone" dataKey="ma200" name="MM 200" stroke="#8B5CF6" strokeWidth={1.25} dot={false} isAnimationActive={false} connectNulls />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        {[["Cours", "hsl(var(--primary))"], ["MM 20", "#F59E0B"], ["MM 50", "#10B981"], ["MM 200", "#8B5CF6"]].map(([label, color]) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: color }} />{label}
          </span>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">
        Cours de clôture · moyennes mobiles 20, 50 et 200 séances · du {frDate(summary.first.date)} au {frDate(last.date)} ({prices.length.toLocaleString("fr-FR")} séances).
      </p>

      <div>
        <p className="mb-1 text-[11px] uppercase tracking-wider text-muted-foreground">RSI (14 séances)</p>
        <div className="h-24 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={shown} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <XAxis dataKey="date" hide />
              <YAxis domain={[0, 100]} ticks={[30, 70]} tick={{ fontSize: 10 }} width={56} />
              <ReferenceLine y={70} stroke="hsl(var(--destructive))" strokeDasharray="3 3" />
              <ReferenceLine y={30} stroke="hsl(var(--brand-green-text))" strokeDasharray="3 3" />
              <Tooltip formatter={(v) => [fmt(v, 1), "RSI"]} labelFormatter={frDate} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Line type="monotone" dataKey="rsi" stroke="hsl(var(--primary))" strokeWidth={1.5} dot={false} isAnimationActive={false} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Stat label="Dernier cours" value={formatXOF(last.close)} sub={frDate(last.date)} />
        <Stat label="RSI (14)" value={fmt(last.rsi, 1)} sub={rsiReading(last.rsi)} />
        <Stat label="MM 20" value={last.ma20 == null ? "—" : formatXOF(Math.round(last.ma20))} sub={rel(last.ma20)} />
        <Stat label="MM 50" value={last.ma50 == null ? "—" : formatXOF(Math.round(last.ma50))} sub={rel(last.ma50)} />
        <Stat label="MM 200" value={last.ma200 == null ? "—" : formatXOF(Math.round(last.ma200))} sub={rel(last.ma200)} />
        <Stat label="Plus haut 52 sem." value={summary.high52 == null ? "—" : formatXOF(summary.high52)} />
        <Stat label="Plus bas 52 sem." value={summary.low52 == null ? "—" : formatXOF(summary.low52)} />
        <Stat
          label="Performance 1 an"
          value={summary.perf1y == null ? "—" : formatPercent(summary.perf1y)}
          valueClass={summary.perf1y > 0 ? "text-brand-green-text" : summary.perf1y < 0 ? "text-destructive" : ""}
          sub={`Depuis ${frDate(summary.first.date)} : ${formatPercent(summary.perfSinceStart)}`}
        />
      </div>
      <p className="text-[11px] text-muted-foreground">Indicateurs calculés à titre d'information ; ils ne constituent pas un conseil en investissement.</p>
    </div>
  );
}

function DividendsPanel({ dividends, price, isAdmin }) {
  if (!dividends.length) return <NoData what="Dividendes versés" isAdmin={isAdmin} />;
  const rows = [...dividends].sort((a, b) => a.fiscal_year - b.fiscal_year);
  const total = rows.reduce((s, d) => s + d.net_amount, 0);
  const last = rows[rows.length - 1];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Stat label="Dernier dividende net" value={formatXOF(last.net_amount)} sub={`Exercice ${last.fiscal_year}`} />
        <Stat label="Rendement sur cours actuel" value={price ? `${fmt((last.net_amount / price) * 100, 2)} %` : "—"} />
        <Stat label="Cumul versé" value={formatXOF(total)} sub={`${rows.length} exercice${rows.length > 1 ? "s" : ""} · par action`} />
        <Stat label="Période couverte" value={`${rows[0].fiscal_year} – ${last.fiscal_year}`} />
      </div>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="fiscal_year" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} width={56} tickFormatter={fmtInt} />
            <Tooltip formatter={(v) => [`${fmt(v, 0)} XOF`, "Dividende net"]} labelFormatter={(y) => `Exercice ${y}`} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            <Bar dataKey="net_amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr><th className="px-3 py-2">Exercice</th><th className="px-3 py-2 text-right">Dividende net / action</th><th className="px-3 py-2 text-right">Mise en paiement</th></tr>
          </thead>
          <tbody>
            {[...rows].reverse().map((d) => (
              <tr key={d.id || d.fiscal_year} className="border-t border-border">
                <td className="px-3 py-2">{d.fiscal_year}</td>
                <td className="tnum px-3 py-2 text-right font-medium">{formatXOF(d.net_amount)}</td>
                <td className="tnum px-3 py-2 text-right text-muted-foreground">{frDate(d.payment_date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FundamentalPanel({ financials, dividends, price, isAdmin }) {
  if (!financials.length) return <NoData what="États financiers" isAdmin={isAdmin} />;
  const rows = [...financials].sort((a, b) => b.fiscal_year - a.fiscal_year);
  const latest = rows[0];
  const divOfYear = dividends.find((d) => d.fiscal_year === latest.fiscal_year) || [...dividends].sort((a, b) => b.fiscal_year - a.fiscal_year)[0];
  const r = fundamentalRatios({ price, financial: latest, dividend: divOfYear });
  const money = (v) => (v == null ? "—" : fmtInt(v));
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">Ratios calculés sur l'exercice {latest.fiscal_year} et le cours actuel.</p>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Stat label="PER" value={r.per == null ? "—" : `${fmt(r.per, 1)} x`} sub="Cours / bénéfice par action" />
        <Stat label="P/B" value={r.pbr == null ? "—" : `${fmt(r.pbr, 2)} x`} sub="Cours / capitaux propres par action" />
        <Stat label="ROE" value={r.roe == null ? "—" : `${fmt(r.roe, 1)} %`} sub="Résultat net / capitaux propres" />
        <Stat label="Marge nette" value={r.netMargin == null ? "—" : `${fmt(r.netMargin, 1)} %`} sub="Résultat net / chiffre d'affaires" />
        <Stat label="Rendement du dividende" value={r.yield == null ? "—" : `${fmt(r.yield, 2)} %`} sub={divOfYear ? `Exercice ${divOfYear.fiscal_year}` : undefined} />
        <Stat label="Taux de distribution" value={r.payout == null ? "—" : `${fmt(r.payout, 0)} %`} sub="Dividende / bénéfice par action" />
        <Stat label="BPA" value={r.eps == null ? "—" : formatXOF(Math.round(r.eps))} sub="Bénéfice par action" />
        <Stat label="Capitalisation" value={r.marketCap == null ? "—" : `${fmtInt(r.marketCap)} M XOF`} />
      </div>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Exercice</th>
              <th className="px-3 py-2 text-right">Chiffre d'affaires</th>
              <th className="px-3 py-2 text-right">Résultat net</th>
              <th className="px-3 py-2 text-right">Capitaux propres</th>
              <th className="px-3 py-2 text-right">Total bilan</th>
              <th className="px-3 py-2 text-right">Dette nette</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => (
              <tr key={f.id || f.fiscal_year} className="border-t border-border">
                <td className="px-3 py-2">{f.fiscal_year}</td>
                <td className="tnum px-3 py-2 text-right">{money(f.revenue)}</td>
                <td className="tnum px-3 py-2 text-right font-medium">{money(f.net_income)}</td>
                <td className="tnum px-3 py-2 text-right">{money(f.equity)}</td>
                <td className="tnum px-3 py-2 text-right">{money(f.total_assets)}</td>
                <td className="tnum px-3 py-2 text-right">{money(f.net_debt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-muted-foreground">Montants en millions de XOF. Un ratio affiche « — » lorsqu'une donnée nécessaire n'est pas disponible.</p>
    </div>
  );
}

function DocumentsPanel({ documents }) {
  const groups = Object.keys(DOC_LABELS)
    .map((type) => ({ type, items: documents.filter((d) => (d.doc_type || "AUTRE") === type) }))
    .filter((g) => g.items.length);
  return (
    <div className="space-y-4">
      <a
        href={BRVM_REPORTS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-3 text-sm transition-colors hover:border-brand-blue/40"
      >
        <span>
          <span className="block font-medium">Rapports et états financiers officiels</span>
          <span className="block text-xs text-muted-foreground">Publiés par la BRVM — choisissez la société dans la liste.</span>
        </span>
        <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
      </a>
      {groups.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">Aucun document référencé pour cette société sur la plateforme.</p>
      ) : (
        groups.map((g) => (
          <div key={g.type}>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{DOC_LABELS[g.type]}</p>
            <ul className="divide-y divide-border rounded-lg border border-border">
              {g.items.map((d) => (
                <li key={d.id || d.url}>
                  <a href={d.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-muted/50">
                    <FileText className="h-4 w-4 shrink-0 text-brand-blue" />
                    <span className="min-w-0 flex-1 truncate">{d.title}</span>
                    <span className="tnum shrink-0 text-xs text-muted-foreground">{d.fiscal_year || frDate(d.published_at)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}
