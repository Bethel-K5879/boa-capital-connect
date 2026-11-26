import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Menu } from 'lucide-react';
import Logo from '@/components/brand/Logo';

const ROOT_TITLES = {
  "/": "Tableau de bord",
  "/markets": "Marchés",
  "/funds": "Fonds",
  "/account": "Compte",
  "/deposits": "Dépôts & retraits",
  "/my-subscriptions": "Mes souscriptions",
  "/arbitrage": "Arbitrage",
  "/transactions": "Historique",
  "/history": "Piste d'audit",
  "/profile": "Profil",
};

export default function MobileHeader({ onOpenMenu, user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isRoot = Object.prototype.hasOwnProperty.call(ROOT_TITLES, location.pathname);

  let title = ROOT_TITLES[location.pathname];
  if (!isRoot) {
    if (location.pathname.startsWith("/funds/")) title = "Détail fonds";
    else if (location.pathname.startsWith("/securities/")) title = "Détail titre";
    else title = "BOA Capital";
  }

  const initials =
    user?.full_name?.split(" ").map((s) => s[0]).slice(0, 2).join("") ||
    user?.email?.[0]?.toUpperCase() ||
    "U";

  return (
    <header className="safe-area-top sticky top-0 z-30 select-none bg-background/85 backdrop-blur-md md:hidden">
      <div className="flex h-14 items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-1">
          {!isRoot && (
            <button
              onClick={() => navigate(-1)}
              className="-ml-2 flex items-center justify-center rounded-lg p-2 transition active:scale-95 hover:bg-muted"
              aria-label="Retour"
            >
              <ArrowLeft className="h-5 w-5 text-brand-blue" />
            </button>
          )}
          {isRoot ? (
            <div className="rounded-lg bg-white px-2 py-1">
              <Logo variant="connect" size="sm" />
            </div>
          ) : (
            <h1 className="truncate font-display text-lg font-medium text-foreground">{title}</h1>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-blue-deep text-[11px] font-semibold text-white">
            {initials}
          </div>
          <button
            onClick={onOpenMenu}
            className="-mr-2 flex items-center justify-center rounded-lg p-2 transition active:scale-95 hover:bg-muted"
            aria-label="Ouvrir le menu"
          >
            <Menu className="h-5 w-5 text-foreground" />
          </button>
        </div>
      </div>
    </header>
  );
}