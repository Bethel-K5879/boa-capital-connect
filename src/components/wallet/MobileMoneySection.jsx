import React, { useState } from 'react';
import { formatXOF } from '@/lib/finance';
import { mobileMoneyProviders } from '@/lib/mobileMoney';
import MobileMoneyDialog from './MobileMoneyDialog';
import VisaCardDialog from './VisaCardDialog';
import BankTransferDialog from './BankTransferDialog';
import { ArrowDownToLine, ArrowUpFromLine, CreditCard, Landmark, Smartphone } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Section transversale : dépôts et retraits via les prestataires Mobile Money.
 * Alimente les comptes espèces SGI et SGO — seule source d'argent de la plateforme.
 */
export default function MobileMoneySection({ portfolio, onDone }) {
  const [direction, setDirection] = useState("CREDIT");
  const [selected, setSelected] = useState(null);

  const isDeposit = direction === "CREDIT";

  return (
    <section className="rounded-2xl bg-muted p-5 sm:p-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-md">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-brand-green-text" />
            <p className="label-xs">Mobile Money, carte Visa & virement</p>
          </div>
          <h2 className="mt-2 font-display text-[clamp(1.25rem,2vw,1.75rem)] font-medium leading-tight">
            Dépôts & retraits
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Alimentez vos comptes espèces SGI et SGO via votre opérateur, votre carte Visa ou un virement bancaire, ou retirez vos fonds disponibles.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:max-w-xs">
            <button
              type="button"
              onClick={() => setDirection("CREDIT")}
              aria-pressed={isDeposit}
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-[10px] border px-3 text-xs font-medium transition-colors",
                isDeposit
                  ? "border-brand-green bg-card text-brand-green-text"
                  : "border-border text-muted-foreground hover:bg-card/60"
              )}
            >
              <ArrowDownToLine className="h-4 w-4 shrink-0" /> Déposer
            </button>
            <button
              type="button"
              onClick={() => setDirection("DEBIT")}
              aria-pressed={!isDeposit}
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-[10px] border px-3 text-xs font-medium transition-colors",
                !isDeposit
                  ? "border-destructive bg-card text-destructive"
                  : "border-border text-muted-foreground hover:bg-card/60"
              )}
            >
              <ArrowUpFromLine className="h-4 w-4 shrink-0" /> Retirer
            </button>
          </div>
        </div>

        <div className="flex-1">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
            {isDeposit ? "Choisir un moyen de paiement pour déposer" : "Choisir un moyen de paiement pour retirer"}
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {mobileMoneyProviders.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setSelected(p)}
                className="group flex min-h-[88px] w-full flex-col items-start justify-center gap-2 rounded-xl border border-border bg-card p-3 text-left transition-all hover:border-brand-blue/40 hover:shadow-soft active:scale-[0.99]"
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-xs md:text-[10px] font-bold text-white"
                  style={{ backgroundColor: p.color }}
                >
                  {p.short}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-medium leading-tight">{p.label}</span>
                  <span className="block text-xs md:text-[10px] text-muted-foreground">
                    {isDeposit ? "Dépôt" : "Retrait"}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setSelected({ value: "VISA", label: "Carte Visa", kind: "card" })}
              className="group flex min-h-[64px] w-full items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-all hover:border-brand-blue/40 hover:shadow-soft active:scale-[0.99]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg text-white" style={{ backgroundColor: "#1A1F71" }}>
                <CreditCard className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium leading-tight">Carte Visa</span>
                <span className="block text-xs md:text-[10px] text-muted-foreground">{isDeposit ? "Dépôt" : "Retrait"}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelected({ value: "VIREMENT", label: "Virement bancaire", kind: "bank" })}
              className="group flex min-h-[64px] w-full items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-all hover:border-brand-blue/40 hover:shadow-soft active:scale-[0.99]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg text-white bg-brand-teal">
                <Landmark className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium leading-tight">Virement bancaire</span>
                <span className="block text-xs md:text-[10px] text-muted-foreground">{isDeposit ? "Dépôt" : "Retrait"}</span>
              </span>
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-1 rounded-xl bg-card/60 px-3 py-2.5 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              Solde disponible — SGI :{" "}
              <span className="tnum font-medium text-foreground">{formatXOF(portfolio?.sgi_cash_balance || 0)}</span>
            </span>
            <span>
              SGO :{" "}
              <span className="tnum font-medium text-foreground">{formatXOF(portfolio?.sgo_cash_balance || 0)}</span>
            </span>
          </div>
        </div>
      </div>

      {selected?.kind === "card" && (
        <VisaCardDialog
          direction={direction}
          portfolio={portfolio}
          onClose={() => setSelected(null)}
          onDone={onDone}
        />
      )}
      {selected?.kind === "bank" && (
        <BankTransferDialog
          direction={direction}
          portfolio={portfolio}
          onClose={() => setSelected(null)}
          onDone={onDone}
        />
      )}
      {selected && !selected.kind && (
        <MobileMoneyDialog
          direction={direction}
          provider={selected}
          portfolio={portfolio}
          onClose={() => setSelected(null)}
          onDone={onDone}
        />
      )}
    </section>
  );
}