import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { formatXOF } from '@/lib/finance';
import { mobileMoneyProviders } from '@/lib/mobileMoney';
import MobileMoneyDialog from './MobileMoneyDialog';
import { ArrowDownToLine, ArrowUpFromLine, Smartphone } from 'lucide-react';

/**
 * Section transversale : dépôts et retraits via les prestataires Mobile Money.
 * Alimente les comptes espèces SGI et SGO — seule source d'argent de la plateforme.
 * Mise en page fluide : 2 colonnes sur téléphone, 4 sur tablette et ordinateur.
 */
export default function MobileMoneySection({ portfolio, onDone }) {
  const [direction, setDirection] = useState("CREDIT");
  const [selected, setSelected] = useState(null);

  const isDeposit = direction === "CREDIT";

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 sm:p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-green-soft text-brand-green flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm sm:text-base font-semibold text-brand-blue leading-snug">
              Dépôts & retraits Mobile Money
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Alimentez vos comptes espèces SGI et SGO via votre opérateur, ou retirez vos fonds disponibles.
            </p>
          </div>
        </div>

        {/* Choix de l'opération — boutons pleine largeur, hauteur tactile minimale */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setDirection("CREDIT")}
            aria-pressed={isDeposit}
            className={`min-h-11 w-full px-2 rounded-lg text-xs sm:text-sm font-medium border-2 transition-all flex items-center justify-center gap-1.5 touch-manipulation ${isDeposit ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-border text-muted-foreground"}`}
          >
            <ArrowDownToLine className="w-4 h-4 shrink-0" /> <span className="truncate">Déposer</span>
          </button>
          <button
            type="button"
            onClick={() => setDirection("DEBIT")}
            aria-pressed={!isDeposit}
            className={`min-h-11 w-full px-2 rounded-lg text-xs sm:text-sm font-medium border-2 transition-all flex items-center justify-center gap-1.5 touch-manipulation ${!isDeposit ? "border-red-500 bg-red-50 text-red-700" : "border-border text-muted-foreground"}`}
          >
            <ArrowUpFromLine className="w-4 h-4 shrink-0" /> <span className="truncate">Retirer</span>
          </button>
        </div>

        {/* Opérateurs — cartes d'action toujours visibles */}
        <div>
          <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
            {isDeposit ? "Choisir un opérateur pour déposer" : "Choisir un opérateur pour retirer"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
            {mobileMoneyProviders.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setSelected(p)}
                className="group w-full min-h-[64px] flex items-center gap-2.5 sm:flex-col sm:justify-center sm:gap-1.5 rounded-xl border border-border p-2.5 sm:p-3 hover:border-brand-blue/40 hover:shadow-sm active:scale-[0.98] transition-all text-left sm:text-center touch-manipulation"
              >
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                  style={{ backgroundColor: p.color }}
                >
                  {p.short}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs sm:text-sm font-medium leading-tight break-words">{p.label}</span>
                  <span className="block text-[10px] text-muted-foreground">
                    {isDeposit ? "Dépôt" : "Retrait"}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3 rounded-lg bg-muted/50 p-3 text-[11px] sm:text-xs text-muted-foreground">
          <span className="break-words">Solde disponible — SGI : <span className="font-medium text-foreground">{formatXOF(portfolio?.sgi_cash_balance || 0)}</span></span>
          <span className="break-words">SGO : <span className="font-medium text-foreground">{formatXOF(portfolio?.sgo_cash_balance || 0)}</span></span>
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