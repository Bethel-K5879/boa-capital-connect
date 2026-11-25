import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { usePortfolio } from '@/hooks/usePortfolio';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/layout/PageHeader';
import SecurityCard from '@/components/profile/SecurityCard';
import ComplianceRow from '@/components/profile/ComplianceRow';
import KycDialog from '@/components/profile/KycDialog';
import PinSetupDialog from '@/components/profile/PinSetupDialog';
import AccountDeletion from '@/components/AccountDeletion';
import { ShieldCheck, Lock, Smartphone, FileCheck, Fingerprint, KeyRound, AlertCircle, LogOut } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  const { portfolio, loading, refresh } = usePortfolio();
  const [showKyc, setShowKyc] = useState(false);
  const [showPin, setShowPin] = useState(false);

  async function handleLogout() {
    await base44.auth.logout("/login");
  }

  if (loading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profil & Sécurité"
        subtitle="KYC, 2FA, PIN transactionnel et conformité LCB-FT"
      />

      {/* User card */}
      <Card>
        <CardContent className="p-4 sm:p-5 flex items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full brand-gradient flex items-center justify-center text-white text-lg sm:text-xl font-bold shrink-0">
            {user?.full_name?.split(" ").map(s => s[0]).slice(0, 2).join("") || "U"}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-base sm:text-lg truncate">{user?.full_name || "Utilisateur"}</p>
            <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
            <p className="text-xs text-muted-foreground mt-1">Rôle: {user?.role || "user"}</p>
          </div>
        </CardContent>
      </Card>

      {/* Security status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <SecurityCard
          icon={FileCheck}
          title="KYC"
          status={portfolio?.kyc_status || "NON_SOUMIS"}
          description="Conformité LCB-FT · CENTIF"
          onAction={() => setShowKyc(true)}
          actionLabel={portfolio?.kyc_status === "VALIDE" ? "Voir" : "Compléter"}
        />
        <SecurityCard
          icon={Fingerprint}
          title="2FA / Biométrie"
          status={portfolio?.two_fa_enabled ? "VALIDE" : "NON_SOUMIS"}
          description="Authentification à deux facteurs"
          onAction={() => {}}
          actionLabel="Gérer"
        />
        <SecurityCard
          icon={Lock}
          title="PIN transactionnel"
          status={portfolio?.pin_set ? "VALIDE" : "NON_SOUMIS"}
          description="Obligatoire pour toute opération"
          onAction={() => setShowPin(true)}
          actionLabel={portfolio?.pin_set ? "Modifier" : "Définir"}
        />
      </div>

      {/* Compliance info */}
      <Card>
        <CardHeader><CardTitle className="text-base text-brand-blue">Conformité & Sécurité</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <ComplianceRow icon={ShieldCheck} text="TLS 1.3 — chiffrement de bout en bout" verified />
          <ComplianceRow icon={KeyRound} text="Clés d'idempotence — anti-rejeu sur toute opération financière" verified />
          <ComplianceRow icon={FileCheck} text="Piste d'audit immuable — horodatage certifié des ordres" verified />
          <ComplianceRow icon={AlertCircle} text="Conformité LCB-FT — traçabilité des mouvements de fonds" verified />
          <ComplianceRow icon={AlertCircle} text="Séparation SGI / SGO — legal_entity sur chaque transaction" verified />
          <ComplianceRow icon={Smartphone} text="Mentions légales et d'agrément AMF-UMOA" verified />
        </CardContent>
      </Card>

      {/* Session */}
      <Card>
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-medium text-sm">Session</p>
            <p className="text-xs text-muted-foreground mt-0.5">Se déconnecter de la plateforme sur cet appareil.</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="w-full sm:w-auto text-destructive hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2" /> Se déconnecter
          </Button>
        </CardContent>
      </Card>

      {/* Account deletion */}
      <AccountDeletion />

      {showKyc && <KycDialog portfolio={portfolio} onClose={() => setShowKyc(false)} onDone={() => { refresh(); setShowKyc(false); }} />}
      {showPin && <PinSetupDialog onClose={() => setShowPin(false)} onDone={() => { refresh(); setShowPin(false); }} />}
    </div>
  );
}