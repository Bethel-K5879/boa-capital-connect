import React, { useState } from 'react';
import { formatXOF } from '@/lib/finance';
import { runOperation, isPinError } from '@/lib/operations';
import { runOptimistic } from '@/lib/optimistic';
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

  async function handleConfirm(pin) {
    if (submitting) return;
    setSubmitting(true);
    try {
      // Affichage immédiat (ligne en cours + solde SGI ajusté), puis recalage sur la réponse serveur.
      // PIN, contrôles pré-trade, exécution, solde et position restent appliqués côté serveur.
      const qty = parseInt(quantity) || 0;
      const expected = qty * security.last_price;
      const res = await runOptimistic(
        {
          label: `${side === "ACHAT" ? "Achat" : "Vente"} de ${qty} ${security.symbol}`,
          amount: expected,
          deltas: { SGI: side === "ACHAT" ? -expected : expected },
        },
        () => runOperation("ORDER", {
          symbol: security.symbol,
          side,
          order_type: orderType,
          quantity: qty,
          limit_price: orderType === "MARCHE" ? null : parseInt(limitPrice) || null,
          pin,
        })
      );
      setShowPin(false);
      setResult({ status: res.status, ref: res.ref });
    } catch (e) {
      if (isPinError(e)) throw e; // affiché dans la fenêtre PIN
      setShowPin(false);
      setResult({ status: "ERROR", error: e.message });
    } finally {
      setSubmitting(false);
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
              <div className="w-16 h-16 rounded-full bg-brand-green-soft flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-brand-green-text" />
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
                className={`min-h-11 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${side === "ACHAT" ? "border-brand-green bg-brand-green-soft text-brand-green-text" : "border-border text-muted-foreground hover:bg-muted"}`}
              >
                Achat
              </button>
              <button
                onClick={() => setSide("VENTE")}
                className={`min-h-11 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${side === "VENTE" ? "border-destructive bg-destructive/10 text-destructive" : "border-border text-muted-foreground hover:bg-muted"}`}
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
              variant={side === "ACHAT" ? "success" : "destructive"}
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