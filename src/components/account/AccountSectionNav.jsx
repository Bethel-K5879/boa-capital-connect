import React, { useState } from 'react';
import { ChevronDown, Wallet, ArrowDownUp, PieChart, History, ShieldCheck, ArrowLeftRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Sections de l'espace « Mon compte » : libellé court + repère pour la navigation mobile. */
export const ACCOUNT_TABS = [
  { value: 'comptes', label: 'Comptes & espèces', hint: 'Soldes et positions', icon: Wallet },
  { value: 'depots', label: 'Dépôts & retraits', hint: 'Alimenter ou retirer des espèces', icon: ArrowDownUp },
  { value: 'souscriptions', label: 'Souscriptions', hint: 'Vos parts d’OPCVM', icon: PieChart },
  { value: 'arbitrage', label: 'Arbitrage', hint: 'Passer des OPCVM aux titres, et inversement', icon: ArrowLeftRight },
  { value: 'historique', label: 'Historique', hint: 'Toutes vos opérations', icon: History },
  { value: 'profil', label: 'Profil & sécurité', hint: 'KYC, PIN et double authentification', icon: ShieldCheck },
];

/** Navigation simplifiée mobile et tablette : section courante + accès direct aux cinq sections. */
export default function AccountSectionNav({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const active = ACCOUNT_TABS.find((t) => t.value === value) || ACCOUNT_TABS[0];
  const ActiveIcon = active.icon;

  const select = (next) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-soft">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue-soft text-brand-blue">
          <ActiveIcon className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="label-xs block">Mon compte</span>
          <span className="block truncate text-sm font-semibold text-foreground">{active.label}</span>
        </span>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="divide-y divide-border/60 border-t border-border/70">
          {ACCOUNT_TABS.map((t) => {
            const Icon = t.icon;
            const isActive = t.value === value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => select(t.value)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors',
                  isActive ? 'bg-brand-blue-soft' : 'hover:bg-muted/60'
                )}
              >
                <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-brand-blue' : 'text-muted-foreground')} />
                <span className="min-w-0 flex-1">
                  <span className={cn('block truncate text-sm', isActive ? 'font-semibold text-brand-blue' : 'font-medium text-foreground')}>
                    {t.label}
                  </span>
                  <span className="block truncate text-[11px] text-muted-foreground">{t.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}