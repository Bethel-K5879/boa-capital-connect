import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import Logo from '@/components/brand/Logo';
import {
  LayoutDashboard, TrendingUp, Wallet, Landmark, ArrowLeftRight,
  FileClock, UserCog, ChevronRight, History
} from 'lucide-react';

export const NAV_GROUPS = [
  {
    label: "Vue d'ensemble",
    items: [{ to: "/", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "M1 — Securities (SGI)",
    items: [
      { to: "/markets", label: "SGI", icon: TrendingUp },
      { to: "/account", label: "Comptes & Espèces", icon: Wallet },
    ],
  },
  {
    label: "M2 — Asset Management (SGO)",
    items: [
      { to: "/funds", label: "SGO", icon: Landmark },
      { to: "/my-subscriptions", label: "Mes souscriptions", icon: FileClock },
    ],
  },
  {
    label: "M3 — Synergies",
    items: [
      { to: "/deposits", label: "Dépôts & retraits", icon: Wallet },
      { to: "/arbitrage", label: "Passerelle d'arbitrage", icon: ArrowLeftRight },
      { to: "/transactions", label: "Historique des transactions", icon: History },
      { to: "/history", label: "Piste d'audit", icon: FileClock },
    ],
  },
  {
    label: "Paramètres",
    items: [{ to: "/profile", label: "Profil & KYC", icon: UserCog }],
  },
];

/** Un onglet reste actif sur ses sous-pages (ex. /funds/:id). */
export function isNavActive(pathname, to) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

/**
 * Contenu de la barre latérale (bureau et tiroir mobile).
 * Composant de module : il n'est plus recréé à chaque rendu du layout.
 */
export default function SidebarNav({ pathname, onNavigate }) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo — fond clair obligatoire (logos officiels illisibles sur fond sombre) */}
      <div className="px-5 py-5 border-b border-border bg-card">
        <Logo variant="connect" size="md" />
        <p className="text-[10px] text-muted-foreground mt-2 px-1">
          Plateforme unifiée SGI · SGO
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-5 select-none">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 px-2 mb-1.5">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = isNavActive(pathname, item.to);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-all group",
                      active
                        ? "bg-brand-blue text-white font-medium shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className={cn("w-4 h-4 shrink-0", active ? "text-white" : "text-muted-foreground group-hover:text-foreground")} />
                    <span className="flex-1 truncate">{item.label}</span>
                    {active && <ChevronRight className="w-3.5 h-3.5 text-white/70" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-4 py-3 border-t border-border bg-card">
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          Agréé par l'AMF-UMOA. Conforme LCB-FT.
          <br />
          <span className="text-muted-foreground/60">Mentions légales</span>
        </p>
      </div>
    </div>
  );
}