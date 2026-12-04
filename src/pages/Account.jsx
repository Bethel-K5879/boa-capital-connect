import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/layout/PageHeader';
import AccountsTab from '@/components/account/AccountsTab';
import DepositsTab from '@/components/account/DepositsTab';
import SubscriptionsTab from '@/components/account/SubscriptionsTab';
import HistoryTab from '@/components/account/HistoryTab';
import ProfileTab from '@/components/account/ProfileTab';

const TABS = [
  { value: "comptes", label: "Comptes & espèces" },
  { value: "depots", label: "Dépôts & retraits" },
  { value: "souscriptions", label: "Souscriptions" },
  { value: "historique", label: "Historique" },
  { value: "profil", label: "Profil & sécurité" },
];

/** Espace unique « Mon compte » : comptes, dépôts, souscriptions, historique et profil. */
export default function Account() {
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab = TABS.some((t) => t.value === requested) ? requested : "comptes";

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
        <div className="overflow-x-auto pb-1">
          <TabsList>
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="comptes"><AccountsTab /></TabsContent>
        <TabsContent value="depots"><DepositsTab /></TabsContent>
        <TabsContent value="souscriptions"><SubscriptionsTab /></TabsContent>
        <TabsContent value="historique"><HistoryTab /></TabsContent>
        <TabsContent value="profil"><ProfileTab /></TabsContent>
      </Tabs>
    </div>
  );
}