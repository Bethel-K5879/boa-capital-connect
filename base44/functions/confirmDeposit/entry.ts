import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { settleDeposit } from '../../shared/deposits.ts';
import { currentUser, unauthenticated, isAdmin, forbidden } from '../../shared/guard.ts';

/**
 * Réservé aux administrateurs (en attendant le webhook de l'agrégateur Mobile Money) :
 * confirme ou rejette un dépôt EN_ATTENTE. Seule une confirmation crédite le compte.
 */
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await currentUser(base44);
    if (!user) return unauthenticated();
    // Crédit d'argent réel : réservé aux administrateurs
    if (!isAdmin(user)) return forbidden('Réservé aux administrateurs');

    const { movement_id, decision } = await req.json().catch(() => ({}));
    if (!movement_id || !['CONFIRME', 'REJETE'].includes(decision)) {
      return Response.json({ error: 'movement_id et decision (CONFIRME | REJETE) requis' }, { status: 400 });
    }

    const sr = base44.asServiceRole;
    const mv = await sr.entities.CashMovement.get(movement_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!mv) return Response.json({ error: 'Mouvement introuvable' }, { status: 404 });
    if (mv.direction !== 'CREDIT' || mv.status !== 'EN_ATTENTE') {
      return Response.json({ error: 'Ce mouvement n\'est pas un dépôt en attente' }, { status: 400 });
    }

    // Réservation atomique + crédit : voir settleDeposit (partagé avec le webhook du prestataire)
    if (!(await settleDeposit(sr, mv, decision, 'Décision administrateur'))) {
      return Response.json({ error: 'Ce dépôt a déjà été traité' }, { status: 409 });
    }

    return Response.json({ ok: true, status: decision });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}