import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const ROOT_TITLES = {
  "/": "Tableau de bord",
  "/markets": "SGI",
  "/funds": "SGO",
  "/account": "Comptes & Espèces",
  "/my-subscriptions": "Mes souscriptions",
  "/arbitrage": "Passerelle d'arbitrage",
  "/history": "Piste d'audit",
  "/profile": "Profil & Sécurité",
};

export default function MobileHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const isRoot = Object.prototype.hasOwnProperty.call(ROOT_TITLES, location.pathname);

  let title = ROOT_TITLES[location.pathname];
  if (!isRoot) {
    if (location.pathname.startsWith("/funds/")) title = "Détail fonds";
    else title = "BOA Capital";
  }

  return (
    <header
      className="lg:hidden sticky top-0 z-30 bg-card/95 backdrop-blur-sm border-b border-border select-none"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="h-14 flex items-center justify-between px-3">
        <div className="flex items-center gap-1 min-w-0">
          {!isRoot && (
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ml-2 rounded-lg hover:bg-muted active:scale-95 transition flex items-center justify-center"
              aria-label="Retour"
            >
              <ArrowLeft className="w-5 h-5 text-brand-blue" />
            </button>
          )}
          <h1 className="text-base font-semibold text-brand-blue truncate">{title}</h1>
        </div>
      </div>
    </header>
  );
}