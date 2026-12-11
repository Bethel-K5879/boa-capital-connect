import React, { useState } from 'react';
import { formatXOF } from '@/lib/finance';
import { runOperation, isPinError } from '@/lib/operations';
import { runOptimistic } from '@/lib/optimistic';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import PinModal from '@/components/PinModal';
import { ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';

/** Mouvement de fonds sur un compte espèces (rechargement / retrait). */
export default function CashModal({ entity, portfolio, onClose, onDone }) {
  const [direction, setDirection] = useState("CREDIT");
  const [amount, setAmount] = useState("");
  const [source, setSource] = useState("MOBILE_MONEY");
  const [bankName, setBankName] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isSgi = entity === "SGI";
  const balance = isSgi ? portfolio?.sgi_cash_balance : portfolio?.sgo_cash_balance;
  const amt = parseInt(amount) || 0;
  const isTransfer = source === "VIREMENT";
  const bankAccountClean = bankAccount.replace(/[\s-]/g, "").toUpperCase();
  const bankValid = !isTransfer || /^[A-Z0-9]{14,34}$/.test(bankAccountClean);

  async function handleConfirm(pin) {
    setSubmitting(true);
    try {
      // PIN vérifié côté serveur. Retrait : provision vérifiée et débit. Dépôt : crédité uniquement après confirmation.
      // Affichage immédiat : ligne en cours ; un retrait réduit aussitôt le solde affiché
      await runOptimistic(
        {
          label: `${direction === "CREDIT" ? "Dépôt" : "Retrait"} · compte ${entity}`,
          amount: amt,
          deltas: { [entity]: direction === "DEBIT" ? -amt : 0 },
        },
        () => runOperation("CASH", { wallet: entity, direction, amount: amt, channel: source, pin, ...(isTransfer ? { bank_name: bankName, bank_account: bankAccountClean } : {}) })
      );
      setShowPin(false);
      if (direction === "CREDIT") {
        toast({ title: "Dépôt enregistré", description: "Votre compte sera crédité dès la confirmation du paiement." });
      }
      onDone();
    } catch (e) {
      if (isPinError(e)) throw e; // affiché dans la fenêtre PIN
      setShowPin(false);
      toast({ variant: "destructive", title: "Opération refusée", description: e.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Dialog open onOpenChange={onClose}>
        <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-brand-blue">Mouvement de fonds — {entity}</DialogTitle>
            <DialogDescription>Solde actuel: {formatXOF(balance)}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setDirection("CREDIT")} className={`min-h-11 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${direction === "CREDIT" ? "border-brand-green bg-brand-green-soft text-brand-green-text" : "border-border text-muted-foreground"}`}>
                <ArrowDownToLine className="w-4 h-4 inline mr-1.5" /> Recharger
              </button>
              <button onClick={() => setDirection("DEBIT")} className={`min-h-11 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${direction === "DEBIT" ? "border-destructive bg-destructive/10 text-destructive" : "border-border text-muted-foreground"}`}>
                <ArrowUpFromLine className="w-4 h-4 inline mr-1.5" /> Retirer
              </button>
            </div>

            <div>
              <Label className="text-xs">Source / Destination</Label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                  <SelectItem value="VIREMENT">Virement bancaire</SelectItem>
                  <SelectItem value="MYBOA">Compte MyBOA</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isTransfer && (
              <div className="space-y-3 rounded-xl border border-border p-3">
                <p className="text-xs font-medium text-brand-blue">Coordonnées bancaires</p>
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
                  {bankAccount && !bankValid && <p className="text-xs text-destructive mt-1">RIB ou IBAN invalide (14 à 34 caractères).</p>}
                </div>
              </div>
            )}

            <div>
              <Label className="text-xs">Montant (XOF)</Label>
              <Input type="number" min="1" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className="mt-1" />
            </div>

            {direction === "DEBIT" && amt > balance && (
              <p className="text-sm text-destructive">Provision insuffisante.</p>
            )}

            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
              🔒 Conformité LCB-FT: traçabilité du mouvement. PIN transactionnel requis. Clé d'idempotence anti-rejeu.
            </div>
          </div>

          <DialogFooter className="flex-col-reverse sm:flex-row gap-2">
            <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Annuler</Button>
            <Button onClick={() => setShowPin(true)} disabled={!amount || !bankValid || (direction === "DEBIT" && amt > balance) || submitting}
              variant={direction === "CREDIT" ? "success" : "destructive"}
              className="w-full sm:w-auto">
              {direction === "CREDIT" ? "Recharger" : "Retirer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PinModal
        open={showPin}
        onClose={() => setShowPin(false)}
        onConfirm={handleConfirm}
        title="Confirmer le mouvement"
        description={`${direction === "CREDIT" ? "Rechargement" : "Retrait"} de ${formatXOF(amt)} sur le compte ${entity}.`}
      />
    </>
  );
}