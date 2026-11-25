import React, { useState, useEffect } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/AuthContext';
import Logo from '@/components/brand/Logo';
import EntityBadge from '@/components/brand/EntityBadge';
import MobileHeader from '@/components/MobileHeader';
import BottomNav from '@/components/BottomNav';
import {
  LayoutDashboard, TrendingUp, Wallet, Landmark, ArrowLeftRight,
  FileClock, UserCog, Menu, X, ChevronRight, Bell, LogOut, History
} from 'lucide-react';

const navGroups = [
  {
    label: "Vue d'ensemble",
    items: [
      { to: "/", label: "Dashboard", icon: LayoutDashboard, entity: "TRANSVERSE" },
    ],
  },
  {
    label: "M1 — Securities (SGI)",
    items: [
      { to: "/markets", label: "SGI", icon: TrendingUp, entity: "SGI" },
      { to: "/account", label: "Comptes & Espèces", icon: Wallet, entity: "SGI" },
    ],
  },
  {
    label: "M2 — Asset Management (SGO)",
    items: [
      { to: "/funds", label: "SGO", icon: Landmark, entity: "SGO" },
      { to: "/my-subscriptions", label: "Mes souscriptions", icon: FileClock, entity: "SGO" },
    ],
  },
  {
    label: "M3 — Synergies",
    items: [
      { to: "/deposits", label: "Dépôts & retraits", icon: Wallet, entity: "TRANSVERSE" },
      { to: "/arbitrage", label: "Passerelle d'arbitrage", icon: ArrowLeftRight, entity: "TRANSVERSE" },
      { to: "/transactions", label: "Historique des transactions", icon: History, entity: "TRANSVERSE" },
      { to: "/history", label: "Piste d'audit", icon: FileClock, entity: "TRANSVERSE" },
    ],
  },
  {
    label: "Paramètres",
    items: [
      { to: "/profile", label: "Profil & KYC", icon: UserCog, entity: "TRANSVERSE" },
    ],
  },
];

export default function AppLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const initials = user?.full_name?.split(" ").map(s => s[0]).slice(0, 2).join("") || user?.email?.[0]?.toUpperCase() || "U";

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo — fond clair obligatoire (logos officiels illisibles sur fond sombre) */}
      <div className="px-5 py-5 border-b border-border bg-card">
        <Logo variant="connect" size="md" />
        <p className="text-[10px] text-muted-foreground mt-2 px-1">
          Plateforme unifiée SGI · SGO
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-5 select-none">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 px-2 mb-1.5">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = location.pathname === item.to;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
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

      {/* Footer — mentions */}
      <div className="px-4 py-3 border-t border-border bg-card">
        <p className="text-[10px] text-muted-foreground leading-relaxed">
          Agréé par l'AMF-UMOA. Conforme LCB-FT.
          <br />
          <span className="text-muted-foreground/60">Mentions légales</span>
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-background flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-border bg-sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
          <aside className="fixed left-0 top-0 bottom-0 w-72 max-w-[85vw] z-50 bg-sidebar lg:hidden animate-slide-in flex flex-col">
            <div className="flex items-center justify-end px-3 pt-3">
              <button
                className="p-2 rounded-lg hover:bg-muted"
                onClick={() => setMobileOpen(false)}
                aria-label="Fermer le menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <SidebarContent />
            </div>
          </aside>
        </>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top header (back button + page title) */}
        <MobileHeader onOpenMenu={() => setMobileOpen(true)} />

        {/* Desktop header */}
        <header className="hidden md:flex h-16 border-b border-border bg-card/80 backdrop-blur-sm items-center justify-between px-4 lg:px-6 sticky top-0 z-30 select-none">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-muted"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs text-muted-foreground">
                {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button className="relative p-2 rounded-lg hover:bg-muted" aria-label="Notifications">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent" />
            </button>
            <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-border">
              <div className="w-9 h-9 rounded-full brand-gradient flex items-center justify-center text-white text-sm font-semibold">
                {initials}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-sm font-medium truncate max-w-[140px]">{user?.full_name || "Utilisateur"}</p>
                <p className="text-xs text-muted-foreground truncate max-w-[140px]">{user?.email || ""}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-5 sm:py-6 pb-24 md:pb-6 animate-fade-in">
            <React.Suspense
              fallback={<div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" /></div>}
            >
              <Outlet />
            </React.Suspense>
          </div>
        </main>

        {/* Mobile bottom navigation */}
        <BottomNav />
      </div>
    </div>
  );
}