import React, { useState, useEffect } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import MobileHeader from '@/components/MobileHeader';
import BottomNav from '@/components/BottomNav';
import SidebarNav from '@/components/layout/SidebarNav';
import PageLoader from '@/components/layout/PageLoader';
import PullToRefresh from '@/components/layout/PullToRefresh';
import PendingOperations from '@/components/layout/PendingOperations';
import MandatoryPinGate from '@/components/MandatoryPinGate';
import { Menu, X, Bell } from 'lucide-react';

export default function AppLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const initials = user?.full_name?.split(" ").map(s => s[0]).slice(0, 2).join("") || user?.email?.[0]?.toUpperCase() || "U";

  return (
    <div className="flex min-h-[100dvh] bg-background">
      {/* Rail tablette */}
      <aside className="sticky top-0 hidden h-[100dvh] w-[84px] shrink-0 sm:flex lg:hidden">
        <SidebarNav pathname={location.pathname} compact />
      </aside>

      {/* Barre latérale bureau */}
      <aside className="sticky top-0 hidden h-[100dvh] w-[264px] shrink-0 lg:flex">
        <SidebarNav pathname={location.pathname} />
      </aside>

      {/* Tiroir mobile */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-brand-blue-deep/50 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />
          <aside className="fixed bottom-0 left-0 top-0 z-50 flex w-72 max-w-[85vw] animate-slide-in flex-col bg-sidebar lg:hidden">
            <div className="flex items-center justify-end px-3 pt-3">
              <button
                className="rounded-lg p-2 text-sidebar-foreground/70 hover:bg-white/10"
                onClick={() => setMobileOpen(false)}
                aria-label="Fermer le menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <SidebarNav pathname={location.pathname} onNavigate={() => setMobileOpen(false)} />
            </div>
          </aside>
        </>
      )}

      {/* Contenu */}
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader onOpenMenu={() => setMobileOpen(true)} user={user} />

        {/* En-tête bureau */}
        <header className="sticky top-0 z-30 hidden h-[72px] select-none items-center justify-between gap-4 bg-background/80 px-8 backdrop-blur-md sm:flex">
          <div className="flex items-center gap-3">
            <button
              className="hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-[13px] text-muted-foreground first-letter:uppercase">
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button className="relative rounded-[10px] p-2 transition-colors hover:bg-muted" aria-label="Notifications">
              <Bell className="h-[18px] w-[18px] text-muted-foreground" />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand-green" />
            </button>
            <div className="flex items-center gap-2.5 border-l border-border pl-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-blue-deep text-[13px] font-semibold text-white">
                {initials}
              </div>
              <div className="hidden leading-tight sm:block">
                <p className="max-w-[150px] truncate text-[13px] font-medium">{user?.full_name || "Utilisateur"}</p>
                <p className="max-w-[150px] truncate text-[11px] text-muted-foreground">{user?.email || ""}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden">
          <PullToRefresh>
            <div className="mx-auto w-full max-w-[120rem] px-4 py-5 pb-28 sm:px-6 sm:py-6 sm:pb-10 lg:px-8">
              <PendingOperations />
              {/* Transition d'entrée à chaque changement d'écran (désactivée si « réduire les animations ») */}
              <div key={location.pathname} className="animate-page-in">
                <React.Suspense fallback={<PageLoader />}>
                  <Outlet />
                </React.Suspense>
              </div>
            </div>
          </PullToRefresh>
        </main>

        <BottomNav />
      </div>
      <MandatoryPinGate />
    </div>
  );
}