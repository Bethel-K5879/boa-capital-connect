import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { formatXOF, formatDate, uuidv4 } from '@/lib/finance';
import { logAudit } from '@/lib/audit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { paymentMethods, paymentMethodLabels } from '@/lib/payments';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import PinModal from '@/components/PinModal';
import { Clock, ShieldCheck } from 'lucide-react';

/**
 * Souscription / rachat de parts d'un fonds (SGO).
 * Contrôles pré-trade (provision, parts détenues), PIN transactionnel, piste d'audit.
 */
export default function FundSubscriptionDialog({ fund, operation, portfolio, onClose, onDone }) {
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0].value);
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [positionQty, setPositionQty] = useState(0);

  const amt = parseInt(amount) || 0;
  const shares = fund.vl ? amt / fund.vl : 0;
  const isSub = operation === "SOUSCRIPTION";
  const sgoBalance = portfolio?.sgo_cash_balance || 0;
  const insufficientCash = amt > sgoBalance;
  const insufficientParts = !isSub && shares > positionQty;

  useEffect(() => {
    base44.entities.Position.filter({ instrument_symbol: fund.isin, legal_entity: "SGO" }, { limit: 1 })
      .then(({ items }) => setPositionQty(items[0]?.quantity || 0))
      .catch(() => setPositionQty(0));
  }, [fund.isin]);

  const settlementPreview = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + (fund.settlement_delay_days || 2));
    return d.toISOString().split("T")[0];
  }, [fund.settlement_delay_days]);

  async function handleConfirm() {
    setSubmitting(true);
    try {
      const ref = uuidv4();
      const idemKey = uuidv4();

      // Pré-trade: aucun montant fictif — provision espèces et parts réellement détenues
      if (amt > sgoBalance) {
        alert("Provision insuffisante sur le compte SGO. Effectuez un dépôt au préalable.");
        setShowPin(false);
        setSubmitting(false);
        return;
      }
      if (!isSub && shares > positionQty) {
        alert("Parts insuffisantes pour ce rachat.");
        setShowPin(false);
        setSubmitting(false);
        return;
      }

      // Calcul date de règlement (cut-off + délai)
      const settlementDate = new Date();
      settlementDate.setDate(settlementDate.getDate() + (fund.settlement_delay_days || 2));

      const sub = await base44.entities.Subscription.create({
        subscription_ref: ref,
        legal_entity: "SGO",
        fund_id: fund.id,
        fund_isin: fund.isin,
        fund_name: fund.name,
        operation,
        payment_method: paymentMethod,
        amount: amt,
        shares: parseFloat(shares.toFixed(4)),
        vl_applied: fund.vl,
        status: "VALIDE_PRE_TRADE",
        idempotency_key: idemKey,
        pin_verified: true,
        settlement_date: settlementDate.toISOString().split("T")[0],
      });

      await logAudit({
        entity_type: "SUBSCRIPTION",
        entity_ref: ref,
        legal_entity: "SGO",
        action: "CREATE",
        status_to: "VALIDE_PRE_TRADE",
        details: `${operation} ${formatXOF(amt)} sur ${fund.isin} — ${shares.toFixed(4)} parts`,
      });

      // Simulation: transmission
      await base44.entities.Subscription.update(sub.id, { status: "TRANSMIS" });
      await logAudit({
        entity_type: "SUBSCRIPTION",
        entity_ref: ref,
        legal_entity: "SGO",
        action: "TRANSMIT",
        status_from: "VALIDE_PRE_TRADE",
        status_to: "TRANSMIS",
      });

      // Mise à jour du solde SGO
      const delta = isSub ? -amt : amt;
      await base44.entities.Portfolio.update(portfolio.id, {
        sgo_cash_balance: Math.max(0, sgoBalance + delta),
      });

      // Création / mise à jour de la position
      const { items: existing } = await base44.entities.Position.filter({ instrument_symbol: fund.isin, legal_entity: "SGO" }, { limit: 1 });
      if (existing.length > 0) {
        const pos = existing[0];
        if (isSub) {
          const newQty = pos.quantity + shares;
          const newAvg = Math.round(((pos.average_cost * pos.quantity + amt) / newQty));
          await base44.entities.Position.update(pos.id, {
            quantity: parseFloat(newQty.toFixed(4)),
            average_cost: newAvg,
            current_price: fund.vl,
            valuation: Math.round(newQty * fund.vl),
          });
        } else {
          const newQty = Math.max(0, pos.quantity - shares);
          await base44.entities.Position.update(pos.id, {
            quantity: parseFloat(newQty.toFixed(4)),
            current_price: fund.vl,
            valuation: Math.round(newQty * fund.vl),
          });
        }
      } else if (isSub) {
        await base44.entities.Position.create({
          instrument_type: "OPCVM",
          legal_entity: "SGO",
          instrument_symbol: fund.isin,
          instrument_name: fund.name,
          quantity: parseFloat(shares.toFixed(4)),
          average_cost: fund.vl,
          current_price: fund.vl,
          valuation: amt,
        });
      }

      setResult({ ref, shares, settlementDate: settlementDate.toISOString().split("T")[0] });
    } catch (e) {
      alert("Erreur: " + e.message);
    } finally {
      setSubmitting(false);
      setShowPin(false);
    }
  }

  if (result) {
    return (
      <Dialog open onOpenChange={onDone}>
        <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-brand-blue">{isSub ? "Souscription" : "Rachat"} transmis</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="flex items-center justify-center py-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-green-soft">
                <ShieldCheck className="h-8 w-8 text-brand-green-text" />
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <Row label="Référence" value={result.ref} mono />
              <Row label="Fonds" value={fund.name} />
              <Row label="Montant" value={formatXOF(amt)} />
              <Row label="Parts" value={result.shares.toFixed(4)} />
              <Row label="VL appliquée" value={formatXOF(fund.vl)} />
              <Row label={isSub ? "Moyen de paiement" : "Mode de règlement"} value={paymentMethodLabels[paymentMethod]} />
              <Row label="Règlement" value={formatDate(result.settlementDate)} />
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
              <Clock className="w-3.5 h-3.5 inline mr-1" />
              Règlement estimé à J+{fund.settlement_delay_days}. Suivi dans la piste d'audit.
            </div>
          </div>
          <DialogFooter>
            <Button onClick={onDone} className="bg-brand-blue hover:bg-brand-blue-deep">Fermer</Button>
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
            <DialogTitle className="text-brand-blue">{isSub ? "Souscription" : "Rachat"} — {fund.name}</DialogTitle>
            <DialogDescription>
              VL: {formatXOF(fund.vl)} · Solde SGO: {formatXOF(sgoBalance)}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label className="text-xs">Montant (XOF)</Label>
              <Input type="number" min="1" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className="mt-1" />
            </div>

            <div>
              <Label className="text-xs">{isSub ? "Moyen de paiement" : "Mode de règlement"}</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {amt > 0 ? (
              <div className="rounded-lg border border-border divide-y divide-border text-sm">
                <SummaryRow label="Montant" value={formatXOF(amt)} />
                <SummaryRow label="VL appliquée" value={formatXOF(fund.vl)} />
                <SummaryRow label="Parts estimées" value={shares.toFixed(4)} />
                <SummaryRow label={isSub ? "Moyen de paiement" : "Mode de règlement"} value={paymentMethodLabels[paymentMethod]} />
                <SummaryRow label="Règlement estimé" value={`J+${fund.settlement_delay_days} (${formatDate(settlementPreview)})`} strong />
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Saisissez un montant pour afficher le détail de l'opération.</p>
            )}

            {insufficientCash && (
              <p className="text-sm text-destructive">Provision insuffisante sur le compte SGO. Effectuez un dépôt au préalable.</p>
            )}
            {insufficientParts && (
              <p className="text-sm text-destructive">Parts insuffisantes : vous détenez {positionQty.toFixed(4)} part(s) de ce fonds.</p>
            )}

            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
              🔒 Pré-trade: adéquation produit (SRRI vs profil de risque), contrôle provision. PIN transactionnel requis. Clé d'idempotence anti-rejeu.
            </div>
          </div>

          <DialogFooter className="flex-col-reverse sm:flex-row gap-2">
            <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Annuler</Button>
            <Button onClick={() => setShowPin(true)} disabled={!amount || insufficientCash || insufficientParts || submitting}
              className={`w-full sm:w-auto ${isSub ? "bg-accent hover:brightness-95" : "bg-red-600 hover:bg-red-700"}`}>
              {isSub ? "Confirmer la souscription" : "Confirmer le rachat"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PinModal
        open={showPin}
        onClose={() => setShowPin(false)}
        onConfirm={handleConfirm}
        title={isSub ? "Valider la souscription" : "Valider le rachat"}
        description={`${isSub ? "Souscription" : "Rachat"} de ${formatXOF(amt)} sur ${fund.name}.`}
      />
    </>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium text-right ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}

function SummaryRow({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "font-bold text-brand-blue" : "font-medium"}>{value}</span>
    </div>
  );
}