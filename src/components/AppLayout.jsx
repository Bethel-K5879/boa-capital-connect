import React, { useState, useEffect } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import MobileHeader from '@/components/MobileHeader';
import BottomNav from '@/components/BottomNav';
import SidebarNav from '@/components/layout/SidebarNav';
import PageLoader from '@/components/layout/PageLoader';
import { Menu, X, Bell } from 'lucide-react';

export default function AppLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const initials = user?.full_name?.split(" ").map(s => s[0]).slice(0, 2).join("") || user?.email?.[0]?.toUpperCase() || "U";

  // Barre latérale partagée entre le bureau et le tiroir mobile
  const sidebar = <SidebarNav pathname={location.pathname} onNavigate={() => setMobileOpen(false)} />;

  return (
    <div className="min-h-[100dvh] bg-background flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-border bg-sidebar">
        {sidebar}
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
              {sidebar}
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
            <React.Suspense fallback={<PageLoader />}>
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