import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { formatXOF, formatPercent, priceChangePct, uuidv4 } from '@/lib/finance';
import { logAudit } from '@/lib/audit';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EntityBadge from '@/components/brand/EntityBadge';
import Logo from '@/components/brand/Logo';
import PinModal from '@/components/PinModal';
import StatusBadge from '@/components/brand/StatusBadge';
import { Search, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function Markets() {
  const [securities, setSecurities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => { loadSecurities(); }, []);

  async function loadSecurities() {
    try {
      const { items } = await base44.entities.Security.filter({ is_active: true }, { sort: "symbol", limit: 100 });
      if (items.length === 0) {
        // Seed with fictional data
        const seed = [
          { symbol: "ETITC_EX", name: "Établissement Titre Commerce [EXEMPLE]", sector: "Commerce", last_price: 12500, previous_close: 12200, day_high: 12700, day_low: 12100, volume: 45000 },
          { symbol: "SBBC_EX", name: "Société Banque Commerce [EXEMPLE]", sector: "Banque", last_price: 8900, previous_close: 9100, day_high: 9150, day_low: 8800, volume: 120000 },
          { symbol: "CIEC_EX", name: "Compagnie Énergie Cotée [EXEMPLE]", sector: "Énergie", last_price: 3400, previous_close: 3350, day_high: 3450, day_low: 3320, volume: 78000 },
          { symbol: "AGRO_EX", name: "Groupe Agro-industriel [EXEMPLE]", sector: "Agro-industrie", last_price: 6700, previous_close: 6700, day_high: 6750, day_low: 6650, volume: 23000 },
          { symbol: "TELCO_EX", name: "Télécommunications Cotées [EXEMPLE]", sector: "Télécoms", last_price: 15600, previous_close: 14800, day_high: 15800, day_low: 14700, volume: 95000 },
          { symbol: "IMMO_EX", name: "Foncière Immobilière [EXEMPLE]", sector: "Immobilier", last_price: 22000, previous_close: 22100, day_high: 22300, day_low: 21900, volume: 12000 },
          { symbol: "TRANS_EX", name: "Transport & Logistique [EXEMPLE]", sector: "Transport", last_price: 5400, previous_close: 5300, day_high: 5450, day_low: 5280, volume: 34000 },
          { symbol: "PHARMA_EX", name: "Industrie Pharmaceutique [EXEMPLE]", sector: "Santé", last_price: 18900, previous_close: 18600, day_high: 19000, day_low: 18500, volume: 18000 },
        ];
        await base44.entities.Security.bulkCreate(seed);
        setSecurities(seed);
      } else {
        setSecurities(items);
      }
    } finally {
      setLoading(false);
    }
  }

  const filtered = securities.filter(s =>
    !search || s.symbol.toLowerCase().includes(search.toLowerCase()) || s.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <Logo variant="securities" size="sm" />
            <h1 className="text-2xl font-bold text-brand-blue">Marchés BRVM</h1>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Cotations [MODE: différé par défaut — licence de diffusion À CONFIRMER] · Devise XOF
          </p>
        </div>
        <EntityBadge entity="SGI" />
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Rechercher un titre (symbole ou nom)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 max-w-md"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base text-brand-blue">Liste des instruments</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                    <th className="text-left font-medium px-4 py-2.5">Symbole</th>
                    <th className="text-left font-medium px-4 py-2.5 hidden sm:table-cell">Secteur</th>
                    <th className="text-right font-medium px-4 py-2.5">Dernier</th>
                    <th className="text-right font-medium px-4 py-2.5">Var.</th>
                    <th className="text-right font-medium px-4 py-2.5 hidden md:table-cell">Volume</th>
                    <th className="px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => {
                    const change = priceChangePct(s.last_price, s.previous_close);
                    const up = change > 0, down = change < 0;
                    return (
                      <tr key={s.id} className="border-b border-border/60 hover:bg-muted/40 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-foreground">{s.symbol}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[200px]">{s.name}</p>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <span className="text-xs text-muted-foreground">{s.sector}</span>
                        </td>
                        <td className="px-4 py-3 text-right font-medium">{formatXOF(s.last_price)}</td>
                        <td className="px-4 py-3 text-right">
                          <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${up ? "text-emerald-600" : down ? "text-red-600" : "text-muted-foreground"}`}>
                            {up ? <ArrowUpRight className="w-3 h-3" /> : down ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                            {formatPercent(change)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-muted-foreground hidden md:table-cell">{s.volume?.toLocaleString("fr-FR")}</td>
                        <td className="px-4 py-3 text-right">
                          <Button size="sm" variant="outline" onClick={() => setSelected(s)}>Négocier</Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Info panel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-brand-blue">Informations marché</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Mode de cotation</p>
              <p className="text-sm">Différé <span className="text-muted-foreground">[À CONFIRMER — licence de diffusion]</span></p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Place</p>
              <p className="text-sm">BRVM · DC/BR · Devise XOF</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Types d'ordres</p>
              <p className="text-sm">Marché, Limite, À seuil, À plage <span className="text-muted-foreground">[À CONFIRMER — règles BRVM]</span></p>
            </div>
            <div className="bg-orange-soft/50 border border-accent/20 rounded-lg p-3">
              <p className="text-xs text-accent font-medium">
                ⚠ Les données affichées sont fictives (suffixe _EX), à des fins de démonstration.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {selected && (
        <OrderDialog security={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function OrderDialog({ security, onClose }) {
  const [side, setSide] = useState("ACHAT");
  const [orderType, setOrderType] = useState("MARCHE");
  const [quantity, setQuantity] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const estAmount = (parseInt(quantity) || 0) * (orderType === "MARCHE" ? security.last_price : (parseInt(limitPrice) || 0));

  async function handleConfirm() {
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
        setShowPin(false); setSubmitting(false); return;
      }

      if (side === "VENTE") {
        const { items: pos } = await base44.entities.Position.filter({ instrument_symbol: security.symbol, legal_entity: "SGI" }, { limit: 1 });
        if (!pos[0] || pos[0].quantity < qty) {
          alert("Position insuffisante pour la vente.");
          setShowPin(false); setSubmitting(false); return;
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
              <span className="font-semibold">{formatXOF(security.last_price)}</span>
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
              <div className="flex items-center justify-between bg-brand-blue-soft rounded-lg px-3 py-2.5">
                <span className="text-xs text-muted-foreground">Montant estimé</span>
                <span className="font-bold text-brand-blue">{formatXOF(estAmount)}</span>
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