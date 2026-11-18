import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { formatXOF } from '@/lib/finance';
import { mobileMoneyProviders } from '@/lib/mobileMoney';
import MobileMoneyDialog from './MobileMoneyDialog';
import { ArrowDownToLine, ArrowUpFromLine, Smartphone } from 'lucide-react';

/**
 * Section transversale : dépôts et retraits via les prestataires Mobile Money.
 * Alimente les comptes espèces SGI et SGO — seule source d'argent de la plateforme.
 */
export default function MobileMoneySection({ portfolio, onDone }) {
  const [direction, setDirection] = useState("CREDIT");
  const [selected, setSelected] = useState(null);

  const isDeposit = direction === "CREDIT";

  return (
    <Card>
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-green-soft text-brand-green flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-brand-blue">Dépôts & retraits Mobile Money</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Alimentez vos comptes espèces SGI et SGO via votre opérateur, ou retirez vos fonds disponibles.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setDirection("CREDIT")}
            className={`py-2.5 rounded-lg text-sm font-medium border-2 transition-all flex items-center justify-center gap-1.5 ${isDeposit ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-border text-muted-foreground"}`}
          >
            <ArrowDownToLine className="w-4 h-4" /> Déposer
          </button>
          <button
            onClick={() => setDirection("DEBIT")}
            className={`py-2.5 rounded-lg text-sm font-medium border-2 transition-all flex items-center justify-center gap-1.5 ${!isDeposit ? "border-red-500 bg-red-50 text-red-700" : "border-border text-muted-foreground"}`}
          >
            <ArrowUpFromLine className="w-4 h-4" /> Retirer
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          {mobileMoneyProviders.map((p) => (
            <button
              key={p.value}
              onClick={() => setSelected(p)}
              className="group flex items-center sm:flex-col gap-2 sm:gap-1.5 rounded-xl border border-border p-2.5 sm:p-3 hover:border-brand-blue/40 hover:shadow-sm transition-all text-left sm:text-center"
            >
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                style={{ backgroundColor: p.color }}
              >
                {p.short}
              </span>
              <span className="min-w-0">
                <span className="block text-xs sm:text-sm font-medium truncate">{p.label}</span>
                <span className="block text-[10px] text-muted-foreground">
                  {isDeposit ? "Dépôt" : "Retrait"}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
          <span>Solde disponible — SGI : {formatXOF(portfolio?.sgi_cash_balance || 0)}</span>
          <span>SGO : {formatXOF(portfolio?.sgo_cash_balance || 0)}</span>
        </div>
      </CardContent>

      {selected && (
        <MobileMoneyDialog
          direction={direction}
          provider={selected}
          portfolio={portfolio}
          onClose={() => setSelected(null)}
          onDone={onDone}
        />
      )}
    </Card>
  );
}