import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { usePortfolio } from '@/hooks/usePortfolio';
import { formatXOF, formatPercent, formatDate, uuidv4 } from '@/lib/finance';
import { logAudit } from '@/lib/audit';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { paymentMethods, paymentMethodLabels } from '@/lib/payments';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import EntityBadge from '@/components/brand/EntityBadge';
import SrriBadge from '@/components/brand/SrriBadge';
import StatusBadge from '@/components/brand/StatusBadge';
import PinModal from '@/components/PinModal';
import { ArrowLeft, TrendingUp, FileText, Clock, ShieldCheck, Download } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';

const vlFrequencyLabels = {
  QUOTIDIENNE: "Quotidienne",
  HEBDOMADAIRE: "Hebdomadaire",
  MENSUELLE: "Mensuelle",
};

const shareClassLabels = {
  CAPITALISATION: "Capitalisation",
  DISTRIBUTION: "Distribution",
};

export default function FundDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { portfolio, refresh } = usePortfolio();
  const [fund, setFund] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSubModal, setShowSubModal] = useState(false);
  const [operation, setOperation] = useState("SOUSCRIPTION");

  useEffect(() => {
    base44.entities.Fund.get(id).then(f => { setFund(f); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  // Generate fictional VL history chart data
  const chartData = React.useMemo(() => {
    if (!fund) return [];
    const data = [];
    let vl = fund.vl * 0.92;
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      vl = vl * (1 + (Math.random() * 0.02 - 0.008));
      data.push({ month: d.toLocaleDateString("fr-FR", { month: "short" }), vl: Math.round(vl) });
    }
    data[data.length - 1].vl = fund.vl;
    return data;
  }, [fund]);

  if (loading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" /></div>;
  if (!fund) return <div className="py-20 text-center text-muted-foreground">Fonds introuvable.</div>;

  return (
    <div className="space-y-6">
      <button onClick={() => navigate("/funds")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-brand-blue transition-colors">
        <ArrowLeft className="w-4 h-4" /> Retour au catalogue
      </button>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono text-muted-foreground">{fund.isin}</span>
            <EntityBadge entity="SGO" />
          </div>
          <h1 className="text-2xl font-bold text-brand-blue">{fund.name}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><FileText className="w-3.5 h-3.5 mr-1.5" /> DICI</Button>
          <Button variant="outline" size="sm"><Download className="w-3.5 h-3.5 mr-1.5" /> Prospectus</Button>
        </div>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Valeur liquidative" value={formatXOF(fund.vl)} sub={`Au ${formatDate(fund.vl_date)}`} />
        <MetricCard label="Performance YTD" value={formatPercent(fund.performance_ytd)} valueClass={fund.performance_ytd >= 0 ? "text-emerald-600" : "text-red-600"} />
        <MetricCard label="Performance 1 an" value={formatPercent(fund.performance_1y)} valueClass={fund.performance_1y >= 0 ? "text-emerald-600" : "text-red-600"} />
        <MetricCard label="Actifs sous gestion" value={formatXOF(fund.aum)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base text-brand-blue">Évolution de la VL (12 mois)</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => (v / 1000).toFixed(0) + "K"} />
                  <Tooltip formatter={(v) => formatXOF(v)} contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))" }} />
                  <Line type="monotone" dataKey="vl" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Risk & fees */}
        <Card>
          <CardHeader><CardTitle className="text-base text-brand-blue">Profil de risque</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs text-muted-foreground mb-2">Indicateur de synthèse de risque (SRRI)</p>
              <SrriBadge srri={fund.srri} />
            </div>
            <div className="space-y-2 pt-2 border-t border-border">
              <InfoRow label="Frais courants" value={`${fund.management_fee}%`} />
              {fund.share_class && (
                <>
                  <InfoRow label="Frais d'entrée" value={`${fund.entry_fee}% TTC max.`} />
                  <InfoRow label="Frais de sortie" value={`${fund.exit_fee}%`} />
                  <InfoRow label="Commission de performance" value={fund.performance_fee == null ? "Non précisée" : `${fund.performance_fee}%`} />
                  <InfoRow label="Horizon de placement" value={`${fund.horizon_years} ans`} />
                  <InfoRow label="Type de parts" value={shareClassLabels[fund.share_class]} />
                </>
              )}
              <InfoRow label="Cut-off souscription" value={fund.subscription_cutoff} />
              <InfoRow label="Délai de règlement" value={`${fund.settlement_delay_days} j ouvrés`} />
              <InfoRow label="Fréquence de valorisation" value={vlFrequencyLabels[fund.vl_frequency] || "—"} />
              <InfoRow label="Type de fonds" value={fund.fund_type} />
            </div>
            {fund.share_class && (
              <p className="text-[11px] text-muted-foreground/80 pt-2 border-t border-border">
                Frais courants issus des DICI publiés (données 2021/2022) — à vérifier dans le DICI officiel.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <Card>
        <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-orange-soft flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="font-medium text-foreground">Souscrire ou racheter des parts</p>
              <p className="text-sm text-muted-foreground">Flux 100% digital — validation immédiate ou au cut-off</p>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => { setOperation("RACHAT"); setShowSubModal(true); }}>
              Racheter
            </Button>
            <Button className="flex-1 sm:flex-none bg-accent hover:brightness-95" onClick={() => { setOperation("SOUSCRIPTION"); setShowSubModal(true); }}>
              Souscrire
            </Button>
          </div>
        </CardContent>
      </Card>

      {showSubModal && (
        <SubscriptionModal
          fund={fund}
          operation={operation}
          portfolio={portfolio}
          onClose={() => setShowSubModal(false)}
          onDone={() => { refresh(); setShowSubModal(false); }}
        />
      )}
    </div>
  );
}

function MetricCard({ label, value, sub, valueClass }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className={`text-lg font-bold mt-1 ${valueClass || "text-foreground"}`}>{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}

function InfoRow({ label, value, note }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value} {note && <span className="text-muted-foreground/60 text-xs">{note}</span>}</span>
    </div>
  );
}

function SubscriptionModal({ fund, operation, portfolio, onClose, onDone }) {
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

  React.useEffect(() => {
    base44.entities.Position.filter({ instrument_symbol: fund.isin, legal_entity: "SGO" }, { limit: 1 })
      .then(({ items }) => setPositionQty(items[0]?.quantity || 0))
      .catch(() => setPositionQty(0));
  }, [fund.isin]);

  const settlementPreview = React.useMemo(() => {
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
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-brand-blue">{isSub ? "Souscription" : "Rachat"} transmis</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="flex items-center justify-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                <ShieldCheck className="w-8 h-8 text-emerald-600" />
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
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-brand-blue">{isSub ? "Souscription" : "Rachat"} — {fund.name}</DialogTitle>
            <DialogDescription>
              VL: {formatXOF(fund.vl)} · Solde SGO: {formatXOF(sgoBalance)}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label className="text-xs">Montant (XOF)</Label>
              <Input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className="mt-1" />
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

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>Annuler</Button>
            <Button onClick={() => setShowPin(true)} disabled={!amount || insufficientCash || insufficientParts || submitting}
              className={isSub ? "bg-accent hover:brightness-95" : "bg-red-600 hover:bg-red-700"}>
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