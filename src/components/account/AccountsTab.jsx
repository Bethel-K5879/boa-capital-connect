import React, { useState } from 'react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageLoader from '@/components/layout/PageLoader';
import EmptyState from '@/components/layout/EmptyState';
import CashCard from '@/components/account/CashCard';
import PositionsTable from '@/components/account/PositionsTable';
import CashModal from '@/components/account/CashModal';
import MobileMoneySection from '@/components/wallet/MobileMoneySection';
import { Building2, Coins } from 'lucide-react';

/** Onglet « Comptes & espèces » : soldes, positions titres et OPCVM. */
export default function AccountsTab() {
  const { portfolio, positions, loading, refresh } = usePortfolio();
  const [showCashModal, setShowCashModal] = useState(false);
  const [cashEntity, setCashEntity] = useState("SGI");

  if (loading) return <PageLoader compact />;

  const sgiPositions = positions.filter((p) => p.legal_entity === "SGI");
  const sgoPositions = positions.filter((p) => p.legal_entity === "SGO");

  return (
    <div className="space-y-6">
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

      <MobileMoneySection portfolio={portfolio} onDone={refresh} />

      <Tabs defaultValue="sgi">
        <div className="overflow-x-auto pb-1">
          <TabsList>
            <TabsTrigger value="sgi">Compte-titres (SGI)</TabsTrigger>
            <TabsTrigger value="sgo">Portefeuille OPCVM (SGO)</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="sgi">
          <Card>
            <CardHeader><CardTitle className="text-[0.9375rem] font-semibold text-foreground">Titres détenus — Tenue de compte-conservation</CardTitle></CardHeader>
            <CardContent className="p-0">
              {sgiPositions.length === 0 ? (
                <EmptyState compact icon={Building2} title="Aucune position titres." hint="Passez un ordre depuis les Marchés BRVM." />
              ) : (
                <PositionsTable positions={sgiPositions} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sgo">
          <Card>
            <CardHeader><CardTitle className="text-[0.9375rem] font-semibold text-foreground">Parts OPCVM détenues</CardTitle></CardHeader>
            <CardContent className="p-0">
              {sgoPositions.length === 0 ? (
                <EmptyState compact icon={Coins} title="Aucune position OPCVM." hint="Souscrivez depuis le catalogue SGO." />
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