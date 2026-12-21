import React from "react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";

/**
 * Connexion avec un compte professionnel BOA Capital.
 * Utilise le fournisseur d'identité d'entreprise (Microsoft) : il doit être activé
 * dans Base44 (Paramètres > Authentification). Pour changer de fournisseur,
 * modifier uniquement BOA_PROVIDER.
 */
const BOA_PROVIDER = "microsoft";

export default function BoaAccountButton({ returnTo = "/" }) {
  return (
    <Button
      type="button"
      variant="outline"
      className="w-full h-12 text-sm font-medium"
      onClick={() => base44.auth.loginWithProvider(BOA_PROVIDER, returnTo)}
    >
      <img src="/icon-192.png" alt="" className="w-5 h-5 mr-2 object-contain" draggable={false} />
      Se connecter avec un compte BOA Capital
    </Button>
  );
}
