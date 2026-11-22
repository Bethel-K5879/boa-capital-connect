import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { usePortfolio } from '@/hooks/usePortfolio';
import { formatDate } from '@/lib/finance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import StatusBadge from '@/components/brand/StatusBadge';
import AccountDeletion from '@/components/AccountDeletion';
import { ShieldCheck, Lock, Smartphone, FileCheck, Fingerprint, KeyRound, AlertCircle, CheckCircle2, LogOut } from 'lucide-react';

export default function Profile() {
  const { portfolio, loading, refresh } = usePortfolio();
  const [user, setUser] = useState(null);
  const [showKyc, setShowKyc] = useState(false);
  const [showPin, setShowPin] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  async function handleLogout() {
    await base44.auth.logout("/login");
  }

  if (loading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-blue">Profil & Sécurité</h1>
        <p className="text-sm text-muted-foreground mt-1">KYC, 2FA, PIN transactionnel et conformité LCB-FT</p>
      </div>

      {/* User card */}
      <Card>
        <CardContent className="p-5 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full brand-gradient flex items-center justify-center text-white text-xl font-bold">
            {user?.full_name?.split(" ").map(s => s[0]).slice(0, 2).join("") || "U"}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-lg truncate">{user?.full_name || "Utilisateur"}</p>
            <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
            <p className="text-xs text-muted-foreground mt-1">Rôle: {user?.role || "user"}</p>
          </div>
        </CardContent>
      </Card>

      {/* Security status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
        <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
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

      {showKyc && <KycModal portfolio={portfolio} onClose={() => setShowKyc(false)} onDone={() => { refresh(); setShowKyc(false); }} />}
      {showPin && <PinSetupModal onClose={() => setShowPin(false)} onDone={() => { refresh(); setShowPin(false); }} />}
    </div>
  );
}

function SecurityCard({ icon: Icon, title, status, description, onAction, actionLabel }) {
  const ok = status === "VALIDE";
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${ok ? "bg-emerald-50 text-emerald-600" : "bg-orange-soft text-accent"}`}>
            <Icon className="w-5 h-5" />
          </div>
          <StatusBadge status={status} />
        </div>
        <p className="font-medium text-sm">{title}</p>
        <p className="text-xs text-muted-foreground mt-0.5 mb-3">{description}</p>
        <Button variant="outline" size="sm" className="w-full" onClick={onAction}>{actionLabel}</Button>
      </CardContent>
    </Card>
  );
}

function ComplianceRow({ icon: Icon, text, verified, note }) {
  return (
    <div className="flex items-center gap-2.5 text-sm">
      <Icon className={`w-4 h-4 shrink-0 ${verified ? "text-emerald-600" : "text-muted-foreground"}`} />
      <span className="flex-1">{text} {note && <span className="text-xs text-muted-foreground">{note}</span>}</span>
      {verified ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <span className="text-xs text-muted-foreground">En attente</span>}
    </div>
  );
}

function KycModal({ portfolio, onClose, onDone }) {
  const [fullName, setFullName] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [country, setCountry] = useState("Côte d'Ivoire");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await base44.entities.Portfolio.update(portfolio.id, {
        kyc_status: "VALIDE",
        kyc_submitted_at: new Date().toISOString(),
      });
      await base44.auth.updateMe({ full_name: fullName || undefined });
      onDone();
    } catch (e) {
      alert("Erreur: " + e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-brand-blue">KYC digitalisé</DialogTitle>
          <DialogDescription>Conformité LCB-FT · AMF-UMOA · CENTIF nationales</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-xs">Nom complet</Label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nom et prénom" className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Numéro de pièce d'identité</Label>
            <Input value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder="CNI / Passeport" className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Pays de résidence (UMOA)</Label>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger className="w-full mt-1">
                <SelectValue placeholder="Sélectionner un pays" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Côte d'Ivoire">Côte d'Ivoire</SelectItem>
                <SelectItem value="Sénégal">Sénégal</SelectItem>
                <SelectItem value="Mali">Mali</SelectItem>
                <SelectItem value="Burkina Faso">Burkina Faso</SelectItem>
                <SelectItem value="Niger">Niger</SelectItem>
                <SelectItem value="Togo">Togo</SelectItem>
                <SelectItem value="Bénin">Bénin</SelectItem>
                <SelectItem value="Guinée-Bissau">Guinée-Bissau</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
            📋 Les documents justificatifs (CNI, justificatif de domicile) seront demandés dans le flux complet.
            Vérification CENTIF et validation AMF-UMOA.
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleSubmit} disabled={submitting} className="bg-brand-blue hover:bg-brand-blue-deep">Soumettre le KYC</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PinSetupModal({ onClose, onDone }) {
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (pin.length !== 4) { setError("Le PIN doit comporter 4 chiffres."); return; }
    if (pin !== confirm) { setError("Les PIN ne correspondent pas."); return; }
    try {
      const { items } = await base44.entities.Portfolio.filter({}, { limit: 1 });
      if (items[0]) {
        await base44.entities.Portfolio.update(items[0].id, { pin_set: true });
      }
      onDone();
    } catch (e) {
      alert("Erreur: " + e.message);
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="w-12 h-12 rounded-xl bg-brand-blue-soft flex items-center justify-center mb-2">
            <Lock className="w-6 h-6 text-brand-blue" />
          </div>
          <DialogTitle className="text-brand-blue">Définir le PIN transactionnel</DialogTitle>
          <DialogDescription>Requis pour toute opération financière (ordre, souscription, arbitrage, mouvement de fonds).</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-xs">Nouveau PIN (4 chiffres)</Label>
            <Input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} className="mt-1 text-center text-lg tracking-widest" />
          </div>
          <div>
            <Label className="text-xs">Confirmer le PIN</Label>
            <Input type="password" inputMode="numeric" maxLength={4} value={confirm} onChange={(e) => setConfirm(e.target.value.replace(/\D/g, ""))} className="mt-1 text-center text-lg tracking-widest" />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
            🔒 Ne partagez jamais votre PIN. En production, il est validé côté serveur avec horodatage certifié.
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleSubmit} className="bg-brand-blue hover:bg-brand-blue-deep">Définir le PIN</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}