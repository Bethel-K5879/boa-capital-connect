import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Logo from '@/components/brand/Logo';
import ThemeToggle from '@/components/ThemeToggle';

const ROOT_TITLES = {
  "/": "Tableau de bord",
  "/markets": "Marchés",
  "/funds": "Fonds",
  "/account": "Mon compte",
  "/arbitrage": "Arbitrage",
  "/learn": "Apprendre",
  "/history": "Piste d'audit",
};

/** Écran parent utilisé quand il n'y a pas d'historique dans l'app (lien direct, démarrage à froid). */
function parentPath(pathname) {
  if (pathname.startsWith("/funds/")) return "/funds";
  if (pathname.startsWith("/securities/")) return "/markets";
  return "/";
}

export default function MobileHeader({ user }) {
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

  function goBack() {
    // Pages de détail : retour direct à la liste parente (Marchés / Fonds),
    // jamais à l'accueil, quel que soit le chemin d'arrivée.
    const parent = parentPath(location.pathname);
    if (parent !== "/") { navigate(parent); return; }
    // React Router indexe l'historique de l'app : idx 0 = première page ouverte
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
    else navigate(parent, { replace: true });
  }

  return (
    <header className="safe-area-top sticky top-0 z-30 select-none bg-background/85 backdrop-blur-md sm:hidden">
      <div className="flex h-14 items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-1">
          {!isRoot && (
            <button
              onClick={goBack}
              className="-ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition active:scale-95 hover:bg-muted"
              aria-label="Retour"
            >
              <ArrowLeft className="h-5 w-5 text-brand-blue" />
            </button>
          )}
          {isRoot ? (
            <div className="rounded-lg bg-logo-surface px-2 py-1">
              <Logo variant="connect" size="sm" />
            </div>
          ) : (
            <h1 className="truncate font-display text-lg font-medium text-foreground">{title}</h1>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle />
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-blue-deep text-xs font-semibold text-white">
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}