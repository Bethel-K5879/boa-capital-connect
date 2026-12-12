import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { loadSecurityBySymbol } from '@/lib/securities';
import { useRefreshKey } from '@/lib/refreshRegistry';
import { formatXOF, formatPercent, priceChangePct } from '@/lib/finance';
import PageLoader from '@/components/layout/PageLoader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import EntityBadge from '@/components/brand/EntityBadge';
import OrderDialog from '@/components/markets/OrderDialog';
import CompanyAnalysis from '@/components/markets/CompanyAnalysis';
import { ArrowLeft, ArrowUpRight, ArrowDownRight, Minus, TrendingUp } from 'lucide-react';
import { quoteTime } from '@/lib/marketFreshness';
import QuoteFreshness from '@/components/markets/QuoteFreshness';

/**
 * Fiche produit SGI : consultation directe du cours d'un titre coté (BRVM).
 */
export default function SecurityDetail() {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const [security, setSecurity] = useState(null);
  const [position, setPosition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showOrder, setShowOrder] = useState(false);
  const refreshKey = useRefreshKey();

  const loadPosition = useCallback(async (sym) => {
    const { items } = await base44.entities.Position.filter({ instrument_symbol: sym, legal_entity: "SGI" }, { limit: 1 });
    setPosition(items[0] || null);
  }, []);

  // Le titre provient du cache partagé des cotations (aucune requête depuis la liste)
  useEffect(() => {
    let active = true;
    loadSecurityBySymbol(symbol, { force: refreshKey > 0 })
      .then(async (found) => {
        if (!active) return;
        setSecurity(found || null);
        if (found) await loadPosition(found.symbol);
        if (active) setLoading(false);
      })
      .catch(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [symbol, loadPosition, refreshKey]);

  // Statut 404 pour les robots, une fois le chargement terminé
  useEffect(() => {
    if (loading || security) return;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => { document.head.removeChild(meta); };
  }, [loading, security]);

  if (loading) return <PageLoader />;

  if (!security) {
    return <div className="py-20 text-center text-muted-foreground">Titre introuvable.</div>;
  }

  const change = priceChangePct(security.last_price, security.previous_close);
  const changeAbs = security.last_price - (security.previous_close || security.last_price);
  const up = change > 0;
  const down = change < 0;
  const rangePct = security.day_high > security.day_low
    ? Math.min(100, Math.max(0, ((security.last_price - security.day_low) / (security.day_high - security.day_low)) * 100))
    : 50;
  const pnl = position ? (security.last_price - position.average_cost) * position.quantity : 0;

  return (
    <div className="space-y-6">
      {/* Sur mobile, le retour passe par l'en-tête : bouton affiché sur bureau uniquement */}
      <button onClick={() => navigate("/markets")} className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-brand-blue transition-colors">
        <ArrowLeft className="w-4 h-4" /> Retour aux cotations SGI
      </button>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-muted-foreground">{security.sector}</span>
            <EntityBadge entity="SGI" />
          </div>
          <h1 className="text-2xl font-bold text-brand-blue">{security.name}</h1>
          <p className="text-sm text-muted-foreground mt-1">{security.symbol} · BRVM{security.country ? ` · ${security.country}` : ""} · Cotation différée</p>
          <QuoteFreshness at={quoteTime(security)} className="mt-2" />
        </div>
        <Button onClick={() => setShowOrder(true)} className="bg-brand-blue hover:bg-brand-blue-deep w-full sm:w-auto">
          <TrendingUp className="w-4 h-4 mr-2" /> Passer un ordre
        </Button>
      </div>

      {/* Cours */}
      <Card>
        <CardContent className="p-5 space-y-5">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Dernier cours</p>
              <p className="amount text-3xl mt-1">{formatXOF(security.last_price)}</p>
            </div>
            <span className={`tnum inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-sm font-semibold ${up ? "bg-brand-green-soft text-brand-green-text" : down ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>
              {up ? <ArrowUpRight className="w-4 h-4" /> : down ? <ArrowDownRight className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
              {formatXOF(Math.abs(changeAbs))} ({formatPercent(change)})
            </span>
          </div>

          <div>
            <div className="flex justify-between text-xs text-muted-foreground mb-2">
              <span>Plus bas {formatXOF(security.day_low)}</span>
              <span>Plus haut {formatXOF(security.day_high)}</span>
            </div>
            <div className="relative h-2 rounded-full bg-muted">
              <div className="absolute inset-y-0 left-0 rounded-full bg-brand-blue-soft" style={{ width: `${rangePct}%` }} />
              <div className="absolute -top-1 w-4 h-4 rounded-full bg-brand-blue border-2 border-card" style={{ left: `calc(${rangePct}% - 8px)` }} />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <Quote label="Clôture précédente" value={formatXOF(security.previous_close)} />
            <Quote label="Plus haut observé" value={formatXOF(security.day_high)} />
            <Quote label="Plus bas observé" value={formatXOF(security.day_low)} />
            <Quote label="Volume échangé" value={security.volume ? security.volume.toLocaleString("fr-FR") : "—"} />
          </div>
        </CardContent>
      </Card>

      {/* Position détenue */}
      {position && (
        <Card>
          <CardHeader><CardTitle className="text-[0.9375rem] font-semibold text-foreground">Ma position sur ce titre</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Quote label="Quantité" value={`${position.quantity} titres`} />
              <Quote label="Prix de revient" value={formatXOF(position.average_cost)} />
              <Quote label="Valorisation" value={formatXOF(position.quantity * security.last_price)} />
              <Quote
                label="+/- value latente"
                value={formatXOF(pnl)}
                valueClass={pnl >= 0 ? "text-brand-green-text" : "text-destructive"}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {(security.security_type || "ACTION") === "ACTION" && <CompanyAnalysis security={security} />}

      {showOrder && (
        <OrderDialog security={security} onClose={() => { setShowOrder(false); loadPosition(security.symbol); }} />
      )}
    </div>
  );
}

function Quote({ label, value, valueClass }) {
  return (
    <div className="bg-muted/50 rounded-lg p-3">
      <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className={`text-sm font-semibold mt-1 ${valueClass || ""}`}>{value}</p>
    </div>
  );
}