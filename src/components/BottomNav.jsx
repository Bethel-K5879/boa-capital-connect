import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, TrendingUp, Landmark, Wallet, MoreHorizontal,
  ArrowLeftRight, FileClock, History, UserCog, ShieldCheck, Sun, Moon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { isNavActive } from '@/components/layout/SidebarNav';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useTheme } from 'next-themes';

const TABS = [
  { to: "/", label: "Accueil", icon: LayoutDashboard },
  { to: "/markets", label: "Marchés", icon: TrendingUp },
  { to: "/funds", label: "Fonds", icon: Landmark },
  { to: "/account", label: "Compte", icon: Wallet },
];

const MORE = [
  { to: "/account?tab=depots", label: "Dépôts & retraits", icon: Wallet },
  { to: "/account?tab=souscriptions", label: "Mes souscriptions", icon: FileClock },
  { to: "/arbitrage", label: "Arbitrage", icon: ArrowLeftRight },
  { to: "/account?tab=historique", label: "Historique", icon: History },
  { to: "/history", label: "Piste d'audit", icon: ShieldCheck },
  { to: "/account?tab=profil", label: "Profil & KYC", icon: UserCog },
];

// Dernier écran visité par onglet (conservé pendant la session de la WebView)
const STORAGE_KEY = "boa.tabPaths";
const lastPaths = (() => {
  try { return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
})();

/** Onglet propriétaire d'un écran (la fiche titre appartient à « Marchés »). */
function tabFor(pathname) {
  if (pathname.startsWith("/securities/")) return "/markets";
  return TABS.find((t) => isNavActive(pathname, t.to))?.to ?? null;
}

export default function BottomNav() {
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const currentTab = tabFor(location.pathname);

  useEffect(() => {
    if (!currentTab) return;
    lastPaths[currentTab] = location.pathname + location.search;
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(lastPaths)); } catch { /* stockage indisponible */ }
  }, [currentTab, location.pathname, location.search]);

  const moreActive = MORE.some((m) => isNavActive(location.pathname, m.to));

  return (
    <>
      <nav className="safe-area-bottom fixed bottom-0 left-0 right-0 z-30 select-none border-t border-border bg-card/95 backdrop-blur-md sm:hidden">
        <div className="flex h-16 items-stretch justify-around">
          {TABS.map((t) => {
            const active = currentTab === t.to;
            const Icon = t.icon;
            // Onglet actif : retour à sa racine. Sinon : dernier écran visité dans cet onglet.
            return (
              <Link
                key={t.to}
                to={active ? t.to : (lastPaths[t.to] || t.to)}
                replace={active}
                className={cn(
                  "relative flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                  active ? "text-brand-blue" : "text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{t.label}</span>
                {active && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-brand-green" />}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={cn(
              "relative flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
              moreActive ? "text-brand-blue" : "text-muted-foreground"
            )}
          >
            <MoreHorizontal className="h-5 w-5" />
            <span>Plus</span>
            {moreActive && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-brand-green" />}
          </button>
        </div>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl">
          <SheetHeader>
            <SheetTitle className="font-display font-medium">Mon espace</SheetTitle>
          </SheetHeader>
          <div className="mt-4 grid grid-cols-2 gap-2 pb-4">
            {MORE.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.to}
                  to={m.to}
                  onClick={() => setMoreOpen(false)}
                  className="flex min-h-11 items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-3 text-[13px] font-medium transition-colors hover:bg-muted"
                >
                  <Icon className="h-4 w-4 text-brand-blue" />
                  <span className="truncate">{m.label}</span>
                </Link>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="flex w-full items-center gap-2.5 rounded-xl border border-border px-3 py-3 text-[13px] font-medium text-muted-foreground"
          >
            {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {resolvedTheme === "dark" ? "Passer en thème clair" : "Passer en thème sombre"}
          </button>
        </SheetContent>
      </Sheet>
    </>
  );
}