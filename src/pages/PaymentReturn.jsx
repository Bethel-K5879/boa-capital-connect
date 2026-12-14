import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { refreshPortfolio } from '@/hooks/usePortfolio';
import { formatXOF } from '@/lib/finance';
import { getMobileMoneyProvider } from '@/lib/mobileMoney';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';

const POLL_MS = 3000;
const MAX_POLLS = 40; // ~2 minutes

/**
 * Page de retour du portail du prestataire de paiement : suit l'état du dépôt (confirmé par le prestataire
 * via le webhook) sans jamais le considérer réussi sur la seule foi de l'adresse de retour.
 */
export default function PaymentReturn() {
  const [params] = useSearchParams();
  const ref = params.get("ref") || "";
  const [movement, setMovement] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!ref) { setNotFound(true); return; }
    let active = true;
    let polls = 0;
    let timer;
    const tick = async () => {
      try {
        const { items } = await base44.entities.CashMovement.filter({ reference: ref }, { limit: 1 });
        if (!active) return;
        const mv = items[0];
        if (!mv) { setNotFound(true); return; }
        setMovement(mv);
        if (mv.status !== "EN_ATTENTE") {
          if (mv.status === "CONFIRME") refreshPortfolio();
          return;
        }
      } catch { /* nouvel essai */ }
      if (++polls >= MAX_POLLS) { if (active) setTimedOut(true); return; }
      timer = setTimeout(tick, POLL_MS);
    };
    tick();
    return () => { active = false; clearTimeout(timer); };
  }, [ref]);

  const status = movement?.status;
  const provider = movement ? getMobileMoneyProvider(movement.provider) : null;

  let icon = <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />;
  let title = "Confirmation du paiement en cours…";
  let text = "Nous attendons la confirmation de votre opérateur. Cela prend en général quelques secondes.";
  if (notFound) {
    icon = <XCircle className="h-8 w-8 text-destructive" />;
    title = "Dépôt introuvable";
    text = "Aucun dépôt ne correspond à ce lien. Consultez votre historique.";
  } else if (status === "CONFIRME") {
    icon = <CheckCircle2 className="h-8 w-8 text-brand-green-text" />;
    title = "Dépôt confirmé";
    text = `${formatXOF(movement.amount)} ont été crédités sur votre compte espèces ${movement.legal_entity}.`;
  } else if (status === "REJETE") {
    icon = <XCircle className="h-8 w-8 text-destructive" />;
    title = "Paiement non abouti";
    text = "Le paiement a été refusé ou annulé. Aucun montant n'a été crédité ; vous pouvez refaire un dépôt.";
  } else if (timedOut) {
    title = "Confirmation toujours en attente";
    text = "Votre dépôt sera crédité dès que l'opérateur l'aura confirmé. Suivez son statut dans votre historique.";
  }

  return (
    <div className="mx-auto max-w-md pt-6">
      <Card>
        <CardContent className="space-y-4 p-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted/60">{icon}</div>
          <h1 className="text-lg font-semibold">{title}</h1>
          <p className="text-sm text-muted-foreground">{text}</p>
          {movement && (
            <dl className="space-y-1.5 rounded-lg bg-muted/50 p-3 text-left text-xs">
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Montant</dt><dd className="font-medium">{formatXOF(movement.amount)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Opérateur</dt><dd className="font-medium">{provider.label}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Référence</dt><dd className="break-all font-mono">{movement.reference}</dd></div>
            </dl>
          )}
          <Button asChild className="w-full bg-brand-blue hover:bg-brand-blue-deep">
            <Link to="/account?tab=depots">Retour à mon compte</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
