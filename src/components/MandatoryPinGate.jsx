import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { accountAction } from '@/lib/operations';
import { usePortfolio, refreshPortfolio } from '@/hooks/usePortfolio';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Lock } from 'lucide-react';

const digitsOnly = (v) => v.replace(/\D/g, "");
const WEAK = new Set(["0000", "1111", "2222", "3333", "4444", "5555", "6666", "7777", "8888", "9999", "1234", "4321"]);

/**
 * Étape d'accueil obligatoire : tant qu'un utilisateur connecté n'a pas défini son PIN transactionnel,
 * cette fenêtre bloque l'application (impossible de la fermer). Seule issue autre que la création : se déconnecter.
 * Le PIN est enregistré et vérifié côté serveur ; le statut vient du portefeuille lu côté serveur.
 */
export default function MandatoryPinGate() {
  const { portfolio } = usePortfolio();
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Portefeuille non chargé (ou en erreur) : on ne bloque pas ; PIN déjà défini : rien à afficher
  if (!portfolio || portfolio.pin_set) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (pin.length !== 4) return setError("Le PIN doit comporter 4 chiffres.");
    if (WEAK.has(pin)) return setError("PIN trop simple : évitez 0000, 1234 ou quatre chiffres identiques.");
    if (pin !== confirm) return setError("Les deux PIN ne correspondent pas.");
    setSaving(true);
    setError("");
    try {
      await accountAction("set_pin", { pin });
      await refreshPortfolio(); // pin_set passe à vrai : la fenêtre disparaît
    } catch (err) {
      setError(err.message || "Impossible d'enregistrer le PIN.");
    } finally {
      setSaving(false);
    }
  }

  const field = (id, label, value, setter, autoFocus) => (
    <div>
      <Label htmlFor={id} className="text-xs">{label}</Label>
      <Input
        id={id}
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={4}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => { setter(digitsOnly(e.target.value)); setError(""); }}
        className="mt-1 text-center text-lg tracking-widest"
      />
    </div>
  );

  return (
    <Dialog open onOpenChange={() => {}}>
      <DialogContent
        className="max-h-[90dvh] max-w-sm overflow-y-auto [&>button]:hidden"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-blue-soft">
            <Lock className="h-6 w-6 text-brand-blue" />
          </div>
          <DialogTitle className="text-brand-blue">Créez votre PIN transactionnel</DialogTitle>
          <DialogDescription>
            Dernière étape pour sécuriser votre compte. Ce code à 4 chiffres vous sera demandé pour valider chaque dépôt, retrait, ordre ou souscription.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {field("gate-pin", "Choisissez un PIN (4 chiffres)", pin, setPin, true)}
          {field("gate-pin-confirm", "Confirmez le PIN", confirm, setConfirm, false)}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
            Ne partagez jamais votre PIN. Il est stocké chiffré et bloqué 15 minutes après 5 essais erronés.
          </div>
          <Button type="submit" disabled={saving || pin.length !== 4 || confirm.length !== 4} className="w-full bg-brand-blue hover:bg-brand-blue-deep">
            {saving ? "Enregistrement..." : "Créer mon PIN"}
          </Button>
          <button
            type="button"
            onClick={() => base44.auth.logout("/login")}
            className="w-full text-center text-xs text-muted-foreground underline-offset-2 hover:underline"
          >
            Se déconnecter
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
