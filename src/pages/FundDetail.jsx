import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { loadFunds } from '@/lib/fundCatalog';
import { useRefreshKey } from '@/lib/refreshRegistry';
import PageLoader from '@/components/layout/PageLoader';
import { usePortfolio } from '@/hooks/usePortfolio';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import EntityBadge from '@/components/brand/EntityBadge';
import FundMetrics from '@/components/funds/FundMetrics';
import FundVlChart from '@/components/funds/FundVlChart';
import FundRiskCard from '@/components/funds/FundRiskCard';
import FundSubscriptionDialog from '@/components/funds/FundSubscriptionDialog';
import { ArrowLeft, TrendingUp, FileText, Download } from 'lucide-react';

export default function FundDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { portfolio, refresh } = usePortfolio();
  const [fund, setFund] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSubModal, setShowSubModal] = useState(false);
  const [operation, setOperation] = useState("SOUSCRIPTION");

  // Fonds lu depuis le catalogue en cache : ouverture instantanée depuis la liste
  const refreshKey = useRefreshKey();
  useEffect(() => {
    let active = true;
    loadFunds({ force: refreshKey > 0 })
      .then((funds) => {
        if (!active) return;
        setFund(funds.find((f) => f.id === id) || null);
        setLoading(false);
      })
      .catch(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, refreshKey]);

  // Statut 404 pour les robots, une fois le chargement terminé
  useEffect(() => {
    if (loading || fund) return;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => { document.head.removeChild(meta); };
  }, [loading, fund]);

  if (loading) return <PageLoader />;
  if (!fund) return <div className="py-20 text-center text-muted-foreground">Fonds introuvable.</div>;

  return (
    <div className="space-y-6">
      {/* Sur mobile, le retour passe par l'en-tête : bouton affiché sur bureau uniquement */}
      <button onClick={() => navigate("/funds")} className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-brand-blue transition-colors">
        <ArrowLeft className="w-4 h-4" /> Retour au catalogue
      </button>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono text-muted-foreground">{fund.isin}</span>
            <EntityBadge entity="SGO" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-brand-blue">{fund.name}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none"><FileText className="w-3.5 h-3.5 mr-1.5" /> DICI</Button>
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none"><Download className="w-3.5 h-3.5 mr-1.5" /> Prospectus</Button>
        </div>
      </div>

      <FundMetrics fund={fund} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <FundVlChart fund={fund} />
        <FundRiskCard fund={fund} />
      </div>

      {/* Actions */}
      <Card>
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-orange-soft flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="font-medium text-foreground">Souscrire ou racheter des parts</p>
              <p className="text-sm text-muted-foreground">Flux 100% digital — validation immédiate ou au cut-off</p>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => { setOperation("RACHAT"); setShowSubModal(true); }}>
              Racheter
            </Button>
            <Button className="flex-1 sm:flex-none bg-accent hover:brightness-95" onClick={() => { setOperation("SOUSCRIPTION"); setShowSubModal(true); }}>
              Souscrire
            </Button>
          </div>
        </CardContent>
      </Card>

      {showSubModal && (
        <FundSubscriptionDialog
          fund={fund}
          operation={operation}
          portfolio={portfolio}
          onClose={() => setShowSubModal(false)}
          onDone={() => { refresh(); setShowSubModal(false); }}
        />
      )}
    </div>
  );
}