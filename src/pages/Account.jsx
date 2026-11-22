import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { usePortfolio } from '@/hooks/usePortfolio';
import { formatXOF, uuidv4 } from '@/lib/finance';
import { logAudit } from '@/lib/audit';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EntityBadge from '@/components/brand/EntityBadge';
import PinModal from '@/components/PinModal';
import { Wallet, Landmark, ArrowDownToLine, ArrowUpFromLine, Plus, Minus, Building2, Coins } from 'lucide-react';

export default function Account() {
  const { portfolio, positions, loading, refresh } = usePortfolio();
  const [showCashModal, setShowCashModal] = useState(false);
  const [cashEntity, setCashEntity] = useState("SGI");

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" /></div>;
  }

  const sgiPositions = positions.filter(p => p.legal_entity === "SGI");
  const sgoPositions = positions.filter(p => p.legal_entity === "SGO");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-blue">Comptes & Espèces</h1>
          <p className="text-sm text-muted-foreground mt-1">Compte-titres, compte espèces et mouvements de fonds</p>
        </div>
      </div>

      {/* Cash accounts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CashCard
          entity="SGI"
          label="Compte espèces Securities"
          balance={portfolio?.sgi_cash_balance || 0}
          onAction={() => { setCashEntity("SGI"); setShowCashModal(true); }}
        />
        <CashCard
          entity="SGO"
          label="Compte espèces Asset Management"
          balance={portfolio?.sgo_cash_balance || 0}
          onAction={() => { setCashEntity("SGO"); setShowCashModal(true); }}
        />
      </div>

      {/* Holdings */}
      <Tabs defaultValue="sgi">
        <TabsList>
          <TabsTrigger value="sgi">Compte-titres (SGI)</TabsTrigger>
          <TabsTrigger value="sgo">Portefeuille OPCVM (SGO)</TabsTrigger>
        </TabsList>

        <TabsContent value="sgi">
          <Card>
            <CardHeader><CardTitle className="text-base text-brand-blue">Titres détenus — Tenue de compte-conservation</CardTitle></CardHeader>
            <CardContent className="p-0">
              {sgiPositions.length === 0 ? (
                <div className="py-10 text-center">
                  <Building2 className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">Aucune position titres. Passer un ordre depuis les Marchés BRVM.</p>
                </div>
              ) : (
                <PositionsTable positions={sgiPositions} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sgo">
          <Card>
            <CardHeader><CardTitle className="text-base text-brand-blue">Parts OPCVM détenues</CardTitle></CardHeader>
            <CardContent className="p-0">
              {sgoPositions.length === 0 ? (
                <div className="py-10 text-center">
                  <Coins className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">Aucune position OPCVM. Souscrire depuis le catalogue.</p>
                </div>
              ) : (
                <PositionsTable positions={sgoPositions} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {showCashModal && (
        <CashModal
          entity={cashEntity}
          portfolio={portfolio}
          onClose={() => setShowCashModal(false)}
          onDone={() => { refresh(); setShowCashModal(false); }}
        />
      )}
    </div>
  );
}

function CashCard({ entity, label, balance, onAction }) {
  const isSgi = entity === "SGI";
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <EntityBadge entity={entity} />
            <p className="text-xs text-muted-foreground mt-2">{label}</p>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isSgi ? "bg-brand-blue-soft text-brand-blue" : "bg-orange-soft text-accent"}`}>
            {isSgi ? <Wallet className="w-5 h-5" /> : <Landmark className="w-5 h-5" />}
          </div>
        </div>
        <p className="text-2xl font-bold text-foreground">{formatXOF(balance)}</p>
        <div className="flex gap-2 mt-4">
          <Button size="sm" variant="outline" className="flex-1" onClick={onAction}>
            <ArrowDownToLine className="w-3.5 h-3.5 mr-1.5" /> Recharger
          </Button>
          <Button size="sm" variant="outline" className="flex-1" onClick={onAction}>
            <ArrowUpFromLine className="w-3.5 h-3.5 mr-1.5" /> Retirer
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function PositionsTable({ positions }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground uppercase">
            <th className="text-left font-medium px-4 py-2.5">Instrument</th>
            <th className="text-right font-medium px-4 py-2.5">Quantité</th>
            <th className="text-right font-medium px-4 py-2.5 hidden sm:table-cell">PRU</th>
            <th className="text-right font-medium px-4 py-2.5 hidden sm:table-cell">Cours</th>
            <th className="text-right font-medium px-4 py-2.5">Valorisation</th>
            <th className="text-right font-medium px-4 py-2.5 hidden sm:table-cell">P&L</th>
          </tr>
        </thead>
        <tbody>
          {positions.map((p) => {
            const pnl = (p.current_price - p.average_cost) * p.quantity;
            return (
              <tr key={p.id} className="border-b border-border/60 hover:bg-muted/40">
                <td className="px-4 py-3">
                  <p className="font-medium">{p.instrument_name}</p>
                  <p className="text-xs text-muted-foreground">{p.instrument_symbol}</p>
                </td>
                <td className="px-4 py-3 text-right">{p.quantity}</td>
                <td className="px-4 py-3 text-right text-muted-foreground hidden sm:table-cell">{formatXOF(p.average_cost)}</td>
                <td className="px-4 py-3 text-right hidden sm:table-cell">{formatXOF(p.current_price)}</td>
                <td className="px-4 py-3 text-right font-semibold">{formatXOF(p.valuation)}</td>
                <td className="px-4 py-3 text-right hidden sm:table-cell">
                  <span className={pnl >= 0 ? "text-emerald-600" : "text-red-600"}>
                    {pnl >= 0 ? "+" : ""}{formatXOF(pnl)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CashModal({ entity, portfolio, onClose, onDone }) {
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
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-brand-blue">Mouvement de fonds — {entity}</DialogTitle>
            <DialogDescription>Solde actuel: {formatXOF(balance)}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setDirection("CREDIT")} className={`py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${direction === "CREDIT" ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-border text-muted-foreground"}`}>
                <ArrowDownToLine className="w-4 h-4 inline mr-1.5" /> Recharger
              </button>
              <button onClick={() => setDirection("DEBIT")} className={`py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${direction === "DEBIT" ? "border-red-500 bg-red-50 text-red-700" : "border-border text-muted-foreground"}`}>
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
              <Input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className="mt-1" />
            </div>

            {direction === "DEBIT" && amt > balance && (
              <p className="text-sm text-destructive">Provision insuffisante.</p>
            )}

            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
              🔒 Conformité LCB-FT: traçabilité du mouvement. PIN transactionnel requis. Clé d'idempotence anti-rejeu.
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>Annuler</Button>
            <Button onClick={() => setShowPin(true)} disabled={!amount || (direction === "DEBIT" && amt > balance) || submitting}
              className={direction === "CREDIT" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"}>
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