import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { formatXOF, uuidv4 } from '@/lib/finance';
import { logAudit } from '@/lib/audit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import PinModal from '@/components/PinModal';
import { ArrowDownToLine, ArrowUpFromLine, CheckCircle2, Smartphone } from 'lucide-react';

const quickAmounts = [5000, 25000, 50000, 100000];

/**
 * Dépôt / retrait Mobile Money sur un compte espèces SGI ou SGO.
 * Contrôle de provision, PIN transactionnel et piste d'audit.
 */
export default function MobileMoneyDialog({ direction, provider, portfolio, onClose, onDone }) {
  const [wallet, setWallet] = useState("SGI");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const isDeposit = direction === "CREDIT";
  const amt = parseInt(amount) || 0;
  const balance = wallet === "SGI" ? (portfolio?.sgi_cash_balance || 0) : (portfolio?.sgo_cash_balance || 0);
  const phoneValid = /^\d{10}$/.test(phone.replace(/\s/g, ""));
  const insufficient = !isDeposit && amt > balance;
  const blocked = !amt || !phoneValid || insufficient || submitting;

  async function handleConfirm() {
    if (submitting) return;
    setSubmitting(true);
    try {
      if (!isDeposit && amt > balance) {
        alert("Provision insuffisante pour ce retrait.");
        return;
      }
      const ref = uuidv4();
      const field = wallet === "SGI" ? "sgi_cash_balance" : "sgo_cash_balance";
      const delta = isDeposit ? amt : -amt;

      await base44.entities.Portfolio.update(portfolio.id, {
        [field]: Math.max(0, balance + delta),
      });

      await logAudit({
        entity_type: "CASH_MOVEMENT",
        entity_ref: ref,
        legal_entity: wallet,
        action: isDeposit ? "CASH_IN" : "CASH_OUT",
        details: `${isDeposit ? "Dépôt" : "Retrait"} ${formatXOF(amt)} via ${provider.label} (${phone}) — idempotency=${uuidv4()}`,
      });

      setResult({ ref });
      onDone?.();
    } catch (e) {
      alert("Erreur: " + e.message);
    } finally {
      setSubmitting(false);
      setShowPin(false);
    }
  }

  if (result) {
    return (
      <Dialog open onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-brand-blue">
              {isDeposit ? "Dépôt initié" : "Retrait initié"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="flex items-center justify-center py-3">
              <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <Row label="Référence" value={result.ref} mono />
              <Row label="Opérateur" value={provider.label} />
              <Row label="Numéro" value={phone} />
              <Row label="Montant" value={formatXOF(amt)} />
              <Row label="Compte crédité" value={`Compte espèces ${wallet}`} />
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
              <Smartphone className="w-3.5 h-3.5 inline mr-1" />
              {isDeposit
                ? `Confirmez le dépôt par ${provider.ussd ? `${provider.ussd} sur votre téléphone` : "l'application de l'opérateur"}.`
                : "Le versement est traité par l'opérateur sous 24 h ouvrées."}
            </div>
          </div>
          <DialogFooter>
            <Button onClick={onClose} className="bg-brand-blue hover:bg-brand-blue-deep">Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <>
      <Dialog open onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-brand-blue">
              {isDeposit ? "Dépôt" : "Retrait"} via {provider.label}
            </DialogTitle>
            <DialogDescription>Compte espèces {wallet} · Solde {formatXOF(balance)}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setWallet("SGI")}
                className={`py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${wallet === "SGI" ? "border-brand-blue bg-brand-blue-soft text-brand-blue" : "border-border text-muted-foreground"}`}
              >
                SGI · Securities
              </button>
              <button
                onClick={() => setWallet("SGO")}
                className={`py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${wallet === "SGO" ? "border-brand-green bg-brand-green-soft text-brand-green" : "border-border text-muted-foreground"}`}
              >
                SGO · Asset Mgmt
              </button>
            </div>

            <div>
              <Label className="text-xs">Numéro {provider.label}</Label>
              <Input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, "").slice(0, 10))}
                placeholder="07 00 00 00 00"
                className="mt-1"
              />
              {phone && !phoneValid && (
                <p className="text-xs text-destructive mt-1">Numéro invalide (10 chiffres attendus).</p>
              )}
            </div>

            <div>
              <Label className="text-xs">Montant (XOF)</Label>
              <Input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="mt-1"
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
                {quickAmounts.map((q) => (
                  <button
                    key={q}
                    onClick={() => setAmount(String(q))}
                    className="py-1.5 rounded-md border border-border text-xs font-medium hover:border-brand-blue/40 hover:text-brand-blue transition-colors"
                  >
                    {formatXOF(q)}
                  </button>
                ))}
              </div>
            </div>

            {insufficient && (
              <p className="text-sm text-destructive">Provision insuffisante pour ce retrait.</p>
            )}

            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
              🔒 Conformité LCB-FT : mouvement tracé dans la piste d'audit. PIN transactionnel requis.
            </div>
          </div>

          <DialogFooter className="sticky bottom-0 bg-background pt-3 -mx-1 px-1 gap-2">
            <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Annuler</Button>
            <Button
              onClick={() => setShowPin(true)}
              disabled={blocked}
              className={`w-full sm:w-auto ${isDeposit ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"}`}
            >
              {isDeposit ? <ArrowDownToLine className="w-4 h-4 mr-1.5" /> : <ArrowUpFromLine className="w-4 h-4 mr-1.5" />}
              {isDeposit ? "Déposer" : "Retirer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PinModal
        open={showPin}
        onClose={() => setShowPin(false)}
        onConfirm={handleConfirm}
        title={isDeposit ? "Valider le dépôt" : "Valider le retrait"}
        description={`${isDeposit ? "Dépôt" : "Retrait"} de ${formatXOF(amt)} via ${provider.label} sur le compte ${wallet}.`}
      />
    </>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium text-right ${mono ? "font-mono text-xs break-all" : ""}`}>{value}</span>
    </div>
  );
}