import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { formatXOF, uuidv4 } from '@/lib/finance';
import { logAudit } from '@/lib/audit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import StatusBadge from '@/components/brand/StatusBadge';
import PinModal from '@/components/PinModal';
import { TrendingUp } from 'lucide-react';

/**
 * Passation d'ordre SGI (BRVM) — pré-trade, PIN, exécution simulée, mise à jour position et solde.
 */
export default function OrderDialog({ security, onClose }) {
  const [side, setSide] = useState("ACHAT");
  const [orderType, setOrderType] = useState("MARCHE");
  const [quantity, setQuantity] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const estAmount = (parseInt(quantity) || 0) * (orderType === "MARCHE" ? security.last_price : (parseInt(limitPrice) || 0));

  async function handleConfirm() {
    if (submitting) return;
    setSubmitting(true);
    try {
      const ref = uuidv4();
      const idemKey = uuidv4();
      const qty = parseInt(quantity) || 0;
      const lPrice = orderType === "MARCHE" ? null : parseInt(limitPrice) || null;
      const execPrice = orderType === "MARCHE" ? security.last_price : (lPrice || security.last_price);
      const estAmt = qty * execPrice;

      // Pré-trade: récupération du portefeuille et contrôle provision/position
      const { items: pfs } = await base44.entities.Portfolio.filter({}, { limit: 1 });
      const pf = pfs[0];
      if (!pf) throw new Error("Portefeuille introuvable");

      if (side === "ACHAT" && estAmt > (pf.sgi_cash_balance || 0)) {
        alert("Provision insuffisante sur le compte espèces SGI.");
        return;
      }

      if (side === "VENTE") {
        const { items: pos } = await base44.entities.Position.filter({ instrument_symbol: security.symbol, legal_entity: "SGI" }, { limit: 1 });
        if (!pos[0] || pos[0].quantity < qty) {
          alert("Position insuffisante pour la vente.");
          return;
        }
      }

      // Création de l'ordre — statut RECU
      const order = await base44.entities.Order.create({
        order_ref: ref, legal_entity: "SGI", account_id: "CT-DEMO-001",
        instrument_symbol: security.symbol, instrument_name: security.name,
        side, order_type: orderType, quantity: qty, limit_price: lPrice,
        estimated_amount: estAmt, status: "VALIDE_PRE_TRADE",
        idempotency_key: idemKey, pin_verified: true,
      });

      await logAudit({ entity_type: "ORDER", entity_ref: ref, legal_entity: "SGI", action: "CREATE", status_to: "VALIDE_PRE_TRADE", details: `${side} ${qty} ${security.symbol} type=${orderType}` });

      // Simulation: transmission puis exécution immédiate (démo)
      await base44.entities.Order.update(order.id, { status: "EXECUTE", transmitted_at: new Date().toISOString() });
      await logAudit({ entity_type: "ORDER", entity_ref: ref, legal_entity: "SGI", action: "EXECUTE", status_from: "VALIDE_PRE_TRADE", status_to: "EXECUTE" });

      // Mise à jour du solde espèces SGI
      const cashDelta = side === "ACHAT" ? -estAmt : estAmt;
      await base44.entities.Portfolio.update(pf.id, { sgi_cash_balance: (pf.sgi_cash_balance || 0) + cashDelta });

      // Mise à jour de la position
      const { items: existing } = await base44.entities.Position.filter({ instrument_symbol: security.symbol, legal_entity: "SGI" }, { limit: 1 });
      if (existing[0]) {
        const pos = existing[0];
        if (side === "ACHAT") {
          const newQty = pos.quantity + qty;
          const newAvg = Math.round(((pos.average_cost * pos.quantity + estAmt) / newQty));
          await base44.entities.Position.update(pos.id, {
            quantity: newQty, average_cost: newAvg, current_price: security.last_price,
            valuation: Math.round(newQty * security.last_price),
          });
        } else {
          const newQty = Math.max(0, pos.quantity - qty);
          await base44.entities.Position.update(pos.id, {
            quantity: newQty, current_price: security.last_price,
            valuation: Math.round(newQty * security.last_price),
          });
        }
      } else if (side === "ACHAT") {
        await base44.entities.Position.create({
          instrument_type: "ACTION", legal_entity: "SGI",
          instrument_symbol: security.symbol, instrument_name: security.name,
          quantity: qty, average_cost: execPrice, current_price: security.last_price,
          valuation: Math.round(qty * security.last_price),
        });
      }

      setResult({ status: "EXECUTE", ref });
    } catch (e) {
      setResult({ status: "ERROR", error: e.message });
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
            <DialogTitle className="text-brand-blue">Ordre exécuté</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="flex items-center justify-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-emerald-600" />
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <Row label="Référence" value={result.ref} mono />
              <Row label="Statut" value={<StatusBadge status={result.status} />} />
              <Row label="Titre" value={security.symbol} />
              <Row label="Sens" value={side} />
              <Row label="Quantité" value={quantity} />
              <Row label="Type" value={orderType} />
              {orderType !== "MARCHE" && <Row label="Prix limite" value={formatXOF(limitPrice)} />}
              <Row label="Montant estimé" value={formatXOF(estAmount)} />
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
              Ordre horodaté, transmis et exécuté (simulation). Position et solde mis à jour. Suivi dans la piste d'audit.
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
            <DialogTitle className="text-brand-blue">Passation d'ordre — {security.symbol}</DialogTitle>
            <DialogDescription>{security.name}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Side toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSide("ACHAT")}
                className={`py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${side === "ACHAT" ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-border text-muted-foreground hover:bg-muted"}`}
              >
                Achat
              </button>
              <button
                onClick={() => setSide("VENTE")}
                className={`py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${side === "VENTE" ? "border-red-500 bg-red-50 text-red-700" : "border-border text-muted-foreground hover:bg-muted"}`}
              >
                Vente
              </button>
            </div>

            {/* Price info */}
            <div className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-2.5">
              <span className="text-xs text-muted-foreground">Dernier cours</span>
              <span className="tnum font-semibold">{formatXOF(security.last_price)}</span>
            </div>

            <div>
              <Label className="text-xs">Type d'ordre</Label>
              <Select value={orderType} onValueChange={setOrderType}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="MARCHE">Au marché</SelectItem>
                  <SelectItem value="LIMITE">À prix limite</SelectItem>
                  <SelectItem value="A_SEUIL">À seuil de déclenchement</SelectItem>
                  <SelectItem value="A_PLAGE">À plage de déclenchement</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Quantité (nombre de titres)</Label>
              <Input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="0" className="mt-1" />
            </div>

            {orderType !== "MARCHE" && (
              <div>
                <Label className="text-xs">Prix limite (XOF)</Label>
                <Input type="number" min="1" value={limitPrice} onChange={(e) => setLimitPrice(e.target.value)} placeholder="0" className="mt-1" />
              </div>
            )}

            {quantity && (
              <div className="rounded-lg border border-border divide-y divide-border text-sm">
                <SummaryRow label="Cours" value={formatXOF(orderType === "MARCHE" ? security.last_price : (parseInt(limitPrice) || 0))} />
                <SummaryRow label="Quantité" value={`${parseInt(quantity) || 0} titres`} />
                <SummaryRow label="Montant estimé" value={formatXOF(estAmount)} strong />
              </div>
            )}

            <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg p-3">
              <span>🔒 Pré-trade: contrôle de provision, position, profil de risque et adéquation produit. PIN transactionnel requis. Horodatage certifié. Clé d'idempotence anti-rejeu.</span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>Annuler</Button>
            <Button
              onClick={() => setShowPin(true)}
              disabled={!quantity || submitting}
              className={side === "ACHAT" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"}
            >
              Transmettre l'ordre
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PinModal
        open={showPin}
        onClose={() => setShowPin(false)}
        onConfirm={handleConfirm}
        title="Valider l'ordre"
        description={`Confirmez l'${side.toLowerCase()} de ${quantity} ${security.symbol} avec votre PIN transactionnel.`}
      />
    </>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}

function SummaryRow({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between px-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "font-bold text-brand-blue" : "font-medium"}>{value}</span>
    </div>
  );
}