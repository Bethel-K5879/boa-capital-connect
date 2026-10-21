import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, TrendingUp, Landmark, UserCog, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { to: "/", label: "Accueil", icon: Sparkles },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/markets", label: "SGI", icon: TrendingUp },
  { to: "/funds", label: "SGO", icon: Landmark },
  { to: "/profile", label: "Profil", icon: UserCog },
];

export default function BottomNav() {
  const location = useLocation();
  return (
    <nav
      className="md:hidden safe-area-bottom fixed bottom-0 left-0 right-0 z-30 bg-card/95 backdrop-blur-sm border-t border-border select-none"
    >
      <div className="flex items-stretch justify-around h-14">
        {TABS.map((t) => {
          const active = location.pathname === t.to;
          const Icon = t.icon;
          return (
            <Link
              key={t.to}
              to={t.to}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 flex-1 text-[10px] font-medium transition-colors",
                active ? "text-brand-blue" : "text-muted-foreground"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}