import React, { useState } from 'react';
import { formatXOF } from '@/lib/finance';
import { runOperation, isPinError } from '@/lib/operations';
import { runOptimistic } from '@/lib/optimistic';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import PinModal from '@/components/PinModal';
import { ArrowDownToLine, ArrowUpFromLine, CheckCircle2, Landmark } from 'lucide-react';

const quickAmounts = [25000, 50000, 100000, 500000];

/** Nettoie une saisie RIB / IBAN : majuscules, sans espaces ni tirets. */
export const cleanBankAccount = (v) => v.replace(/[\s-]/g, "").toUpperCase();
export const isBankAccountValid = (v) => /^[A-Z0-9]{14,34}$/.test(cleanBankAccount(v));

/**
 * Dépôt / retrait par virement bancaire sur un compte espèces SGI ou SGO.
 * Les coordonnées bancaires (banque + RIB/IBAN) sont obligatoires ; contrôle de provision et PIN côté serveur.
 */
export default function BankTransferDialog({ direction, portfolio, onClose, onDone }) {
  const [wallet, setWallet] = useState("SGI");
  const [bankName, setBankName] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const isDeposit = direction === "CREDIT";
  const amt = parseInt(amount) || 0;
  const balance = wallet === "SGI" ? (portfolio?.sgi_cash_balance || 0) : (portfolio?.sgo_cash_balance || 0);
  const accountValid = isBankAccountValid(bankAccount);
  const insufficient = !isDeposit && amt > balance;
  const blocked = !amt || !accountValid || insufficient || submitting;
  const masked = (v) => { const c = cleanBankAccount(v); return `${"•".repeat(Math.max(c.length - 4, 0))}${c.slice(-4)}`; };

  async function handleConfirm(pin) {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await runOptimistic(
        {
          label: `${isDeposit ? "Dépôt" : "Retrait"} virement bancaire · compte ${wallet}`,
          amount: amt,
          deltas: { [wallet]: isDeposit ? 0 : -amt },
        },
        () => runOperation("CASH", {
          wallet,
          direction,
          amount: amt,
          channel: "VIREMENT",
          bank_name: bankName,
          bank_account: cleanBankAccount(bankAccount),
          pin,
        })
      );
      setShowPin(false);
      setResult({ ref: res.ref });
      onDone?.();
    } catch (e) {
      if (isPinError(e)) throw e; // affiché dans la fenêtre PIN
      setShowPin(false);
      toast({ variant: "destructive", title: "Opération refusée", description: e.message });
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <Dialog open onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-brand-blue">{isDeposit ? "Dépôt initié" : "Retrait initié"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="flex items-center justify-center py-3">
              <div className="w-14 h-14 rounded-full bg-brand-green-soft flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-brand-green-text" />
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <Row label="Référence" value={result.ref} mono />
              <Row label="Moyen de paiement" value="Virement bancaire" />
              {bankName && <Row label="Banque" value={bankName} />}
              <Row label="Compte bancaire" value={masked(bankAccount)} mono />
              <Row label="Montant" value={formatXOF(amt)} />
              <Row label={isDeposit ? "Compte à créditer" : "Compte débité"} value={`Compte espèces ${wallet}`} />
              <Row label="Statut" value="En attente de confirmation" />
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
              <Landmark className="w-3.5 h-3.5 inline mr-1" />
              {isDeposit
                ? "Votre compte sera crédité dès la réception et la confirmation du virement."
                : "Le virement vers votre compte bancaire est traité sous 24 à 72 h ouvrées."}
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
        <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-brand-blue">{isDeposit ? "Dépôt" : "Retrait"} par virement bancaire</DialogTitle>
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

            <div className="space-y-3 rounded-xl border border-border p-3">
              <p className="text-xs font-medium text-brand-blue flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5" /> Coordonnées bancaires
              </p>
              <div>
                <Label className="text-xs">Nom de la banque</Label>
                <Input value={bankName} onChange={(e) => setBankName(e.target.value.slice(0, 80))} placeholder="Ex. Bank Of Africa" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs">RIB / IBAN</Label>
                <Input
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value.toUpperCase().replace(/[^A-Z0-9\s-]/g, "").slice(0, 40))}
                  autoComplete="off"
                  placeholder="CI93 CI000 01234 012345678901 23"
                  className="mt-1 font-mono text-sm"
                />
                {bankAccount && !accountValid && (
                  <p className="text-xs text-destructive mt-1">RIB ou IBAN invalide (14 à 34 caractères, lettres et chiffres).</p>
                )}
              </div>
            </div>

            <div>
              <Label className="text-xs">Montant (XOF)</Label>
              <Input type="number" min="1" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className="mt-1" />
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

            {insufficient && <p className="text-sm text-destructive">Provision insuffisante pour ce retrait.</p>}

            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
              🔒 Conformité LCB-FT : mouvement tracé dans la piste d'audit. PIN transactionnel requis.
            </div>
          </div>

          <DialogFooter className="sticky bottom-0 bg-background pt-3 -mx-1 px-1 gap-2">
            <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Annuler</Button>
            <Button onClick={() => setShowPin(true)} disabled={blocked} variant={isDeposit ? "success" : "destructive"} className="w-full sm:w-auto">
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
        description={`${isDeposit ? "Dépôt" : "Retrait"} de ${formatXOF(amt)} par virement bancaire sur le compte ${wallet}.`}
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
