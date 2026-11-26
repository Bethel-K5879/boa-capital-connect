import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import Logo from '@/components/brand/Logo';
import { useAuth } from '@/lib/AuthContext';
import { useTheme } from 'next-themes';
import {
  LayoutDashboard, TrendingUp, Landmark, ArrowLeftRight, Wallet,
  FileClock, History, UserCog, ShieldCheck, Sun, Moon
} from 'lucide-react';

export const NAV_GROUPS = [
  {
    label: "Investir",
    items: [
      { to: "/", label: "Accueil", icon: LayoutDashboard },
      { to: "/markets", label: "Marchés", icon: TrendingUp },
      { to: "/funds", label: "Fonds", icon: Landmark },
      { to: "/arbitrage", label: "Arbitrage", icon: ArrowLeftRight },
    ],
  },
  {
    label: "Mon compte",
    items: [
      { to: "/account", label: "Compte", icon: Wallet },
      { to: "/deposits", label: "Dépôts", icon: Wallet },
      { to: "/my-subscriptions", label: "Mes souscriptions", icon: FileClock },
      { to: "/transactions", label: "Historique", icon: History },
      { to: "/history", label: "Piste d'audit", icon: ShieldCheck },
      { to: "/profile", label: "Profil", icon: UserCog },
    ],
  },
];

/** Un onglet reste actif sur ses sous-pages (ex. /funds/:id). */
export function isNavActive(pathname, to) {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

/**
 * Contenu de la barre latérale (bureau, rail tablette et tiroir mobile).
 * Composant de module : il n'est plus recréé à chaque rendu du layout.
 */
export default function SidebarNav({ pathname, onNavigate, compact = false }) {
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  const initials =
    user?.full_name?.split(" ").map((s) => s[0]).slice(0, 2).join("") ||
    user?.email?.[0]?.toUpperCase() ||
    "U";

  const isDark = resolvedTheme === "dark";

  return (
    <div className="flex h-full w-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Logo officiel — toujours sur fond clair (lisibilité de la charte) */}
      <div className={cn("w-full", compact ? "px-3 py-4" : "px-4 py-5")}>
        <div className="flex items-center justify-center rounded-xl bg-white px-2 py-2.5">
          <Logo variant="connect" size={compact ? "sm" : "md"} />
        </div>
        {!compact && (
          <p className="mt-2 px-1 text-center text-[10px] uppercase tracking-[0.14em] text-sidebar-foreground/45">
            SGI · SGO
          </p>
        )}
      </div>

      <nav
        className={cn(
          "scrollbar-thin w-full flex-1 space-y-6 overflow-y-auto py-2 select-none",
          compact ? "px-2" : "px-3"
        )}
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!compact && (
              <p className="mb-2 px-2 text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-sidebar-foreground/40">
                {group.label}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = isNavActive(pathname, item.to);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onNavigate}
                    title={compact ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center rounded-[10px] text-sm transition-colors",
                      compact ? "h-11 w-full justify-center" : "gap-2.5 px-3 py-2.5",
                      active
                        ? "bg-primary font-medium text-primary-foreground"
                        : "text-sidebar-foreground/65 hover:bg-white/[0.06] hover:text-sidebar-foreground"
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-brand-green" />
                    )}
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    {!compact && <span className="flex-1 truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className={cn("w-full border-t border-sidebar-border", compact ? "p-2" : "p-3")}>
        {!compact && (
          <div className="mb-2 flex items-center gap-2.5 rounded-xl bg-white/[0.04] p-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-green text-[13px] font-semibold text-primary-foreground">
              {initials}
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[13px] font-medium text-sidebar-foreground">
                {user?.full_name || "Utilisateur"}
              </p>
              <p className="truncate text-[11px] text-sidebar-foreground/50">Client BOA Capital</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          aria-label={isDark ? "Passer en thème clair" : "Passer en thème sombre"}
          className={cn(
            "flex items-center rounded-[10px] text-xs text-sidebar-foreground/60 transition-colors hover:bg-white/[0.06] hover:text-sidebar-foreground",
            compact ? "h-10 w-full justify-center" : "w-full gap-2 px-2.5 py-2"
          )}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {!compact && <span>{isDark ? "Thème clair" : "Thème sombre"}</span>}
        </button>
      </div>
    </div>
  );
}