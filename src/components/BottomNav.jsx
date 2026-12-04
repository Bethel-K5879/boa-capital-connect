import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, TrendingUp, Landmark, Wallet, ArrowLeftRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isNavActive } from '@/components/layout/SidebarNav';

const TABS = [
  { to: "/", label: "Accueil", icon: LayoutDashboard },
  { to: "/markets", label: "Marchés", icon: TrendingUp },
  { to: "/funds", label: "Fonds", icon: Landmark },
  { to: "/account", label: "Compte", icon: Wallet },
  { to: "/arbitrage", label: "Arbitrage", icon: ArrowLeftRight },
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
  const currentTab = tabFor(location.pathname);

  useEffect(() => {
    if (!currentTab) return;
    lastPaths[currentTab] = location.pathname + location.search;
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(lastPaths)); } catch { /* stockage indisponible */ }
  }, [currentTab, location.pathname, location.search]);

  return (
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
      </div>
    </nav>
  );
}