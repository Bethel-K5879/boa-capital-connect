import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/layout/PageHeader';
import AccountsTab from '@/components/account/AccountsTab';
import DepositsTab from '@/components/account/DepositsTab';
import SubscriptionsTab from '@/components/account/SubscriptionsTab';
import HistoryTab from '@/components/account/HistoryTab';
import Arbitrage from '@/pages/Arbitrage';
import ProfileTab from '@/components/account/ProfileTab';
import AccountSectionNav, { ACCOUNT_TABS } from '@/components/account/AccountSectionNav';

/** Espace unique « Mon compte » : comptes, dépôts, souscriptions, historique et profil. */
export default function Account() {
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab = ACCOUNT_TABS.some((t) => t.value === requested) ? requested : "comptes";

  function changeTab(value) {
    setParams(value === "comptes" ? {} : { tab: value }, { replace: true });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mon compte"
        subtitle="Comptes espèces, dépôts, souscriptions, historique et profil réunis dans un seul espace"
      />

      <Tabs value={tab} onValueChange={changeTab}>
        <div className="hidden overflow-x-auto pb-1 lg:block">
          <TabsList>
            {ACCOUNT_TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="lg:hidden">
          <AccountSectionNav value={tab} onChange={changeTab} />
        </div>

        <TabsContent value="comptes"><AccountsTab /></TabsContent>
        <TabsContent value="depots"><DepositsTab /></TabsContent>
        <TabsContent value="souscriptions"><SubscriptionsTab /></TabsContent>
        <TabsContent value="arbitrage"><Arbitrage /></TabsContent>
        <TabsContent value="historique"><HistoryTab /></TabsContent>
        <TabsContent value="profil"><ProfileTab /></TabsContent>
      </Tabs>
    </div>
  );
}