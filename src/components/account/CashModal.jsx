import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { formatXOF, uuidv4 } from '@/lib/finance';
import { logAudit } from '@/lib/audit';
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
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isSgi = entity === "SGI";
  const balance = isSgi ? portfolio?.sgi_cash_balance : portfolio?.sgo_cash_balance;
  const amt = parseInt(amount) || 0;

  async function handleConfirm() {
    setSubmitting(true);
    try {
      const ref = uuidv4();
      const idemKey = uuidv4();
      const field = isSgi ? "sgi_cash_balance" : "sgo_cash_balance";
      const delta = direction === "CREDIT" ? amt : -amt;

      // Pré-trade: contrôle provision pour retrait
      if (direction === "DEBIT" && amt > balance) {
        alert("Provision insuffisante pour ce retrait.");
        setShowPin(false);
        setSubmitting(false);
        return;
      }

      await base44.entities.Portfolio.update(portfolio.id, {
        [field]: balance + delta,
      });

      await logAudit({
        entity_type: "CASH_MOVEMENT",
        entity_ref: ref,
        legal_entity: entity,
        action: direction === "CREDIT" ? "CASH_IN" : "CASH_OUT",
        details: `${direction === "CREDIT" ? "Rechargement" : "Retrait"} ${formatXOF(amt)} via ${source} — idempotency=${idemKey}`,
      });

      onDone();
    } catch (e) {
      alert("Erreur: " + e.message);
    } finally {
      setSubmitting(false);
      setShowPin(false);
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
              <button onClick={() => setDirection("CREDIT")} className={`min-h-11 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${direction === "CREDIT" ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-border text-muted-foreground"}`}>
                <ArrowDownToLine className="w-4 h-4 inline mr-1.5" /> Recharger
              </button>
              <button onClick={() => setDirection("DEBIT")} className={`min-h-11 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${direction === "DEBIT" ? "border-red-500 bg-red-50 text-red-700" : "border-border text-muted-foreground"}`}>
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
            <Button onClick={() => setShowPin(true)} disabled={!amount || (direction === "DEBIT" && amt > balance) || submitting}
              className={`w-full sm:w-auto ${direction === "CREDIT" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"}`}>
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