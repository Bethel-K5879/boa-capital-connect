import React, { useState } from 'react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/layout/PageHeader';
import CashCard from '@/components/account/CashCard';
import PositionsTable from '@/components/account/PositionsTable';
import CashModal from '@/components/account/CashModal';
import { Building2, Coins } from 'lucide-react';

export default function Account() {
  const { portfolio, positions, loading, refresh } = usePortfolio();
  const [showCashModal, setShowCashModal] = useState(false);
  const [cashEntity, setCashEntity] = useState("SGI");

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" /></div>;
  }

  const sgiPositions = positions.filter((p) => p.legal_entity === "SGI");
  const sgoPositions = positions.filter((p) => p.legal_entity === "SGO");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Comptes & Espèces"
        subtitle="Compte-titres, compte espèces et mouvements de fonds"
      />

      {/* Cash accounts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <CashCard
          entity="SGI"
          label="Compte espèces Securities"
          balance={portfolio?.sgi_cash_balance || 0}
          onAction={() => { setCashEntity("SGI"); setShowCashModal(true); }}
        />
        <CashCard
          entity="SGO"
          label="Compte espèces Asset Management"
          balance={portfolio?.sgo_cash_balance || 0}
          onAction={() => { setCashEntity("SGO"); setShowCashModal(true); }}
        />
      </div>

      {/* Holdings */}
      <Tabs defaultValue="sgi">
        <div className="overflow-x-auto pb-1">
          <TabsList>
            <TabsTrigger value="sgi">Compte-titres (SGI)</TabsTrigger>
            <TabsTrigger value="sgo">Portefeuille OPCVM (SGO)</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="sgi">
          <Card>
            <CardHeader><CardTitle className="text-base text-brand-blue">Titres détenus — Tenue de compte-conservation</CardTitle></CardHeader>
            <CardContent className="p-0">
              {sgiPositions.length === 0 ? (
                <div className="py-10 text-center">
                  <Building2 className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">Aucune position titres. Passer un ordre depuis les Marchés BRVM.</p>
                </div>
              ) : (
                <PositionsTable positions={sgiPositions} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sgo">
          <Card>
            <CardHeader><CardTitle className="text-base text-brand-blue">Parts OPCVM détenues</CardTitle></CardHeader>
            <CardContent className="p-0">
              {sgoPositions.length === 0 ? (
                <div className="py-10 text-center">
                  <Coins className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">Aucune position OPCVM. Souscrire depuis le catalogue.</p>
                </div>
              ) : (
                <PositionsTable positions={sgoPositions} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {showCashModal && (
        <CashModal
          entity={cashEntity}
          portfolio={portfolio}
          onClose={() => setShowCashModal(false)}
          onDone={() => { refresh(); setShowCashModal(false); }}
        />
      )}
    </div>
  );
}