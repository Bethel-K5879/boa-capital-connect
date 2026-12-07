import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { BALANCE_FIELDS, getOrCreatePortfolio, audit, creditBalance } from '../../shared/ledger.ts';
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

    // Réservation atomique : un dépôt ne peut être traité qu'une seule fois, même en cas de clics simultanés
    const claim = await sr.entities.CashMovement.updateMany(
      { id: mv.id, status: 'EN_ATTENTE' },
      { $set: { status: decision } }
    );
    if (!claim?.updated) return Response.json({ error: 'Ce dépôt a déjà été traité' }, { status: 409 });

    if (decision === 'CONFIRME') {
      const field = BALANCE_FIELDS[mv.legal_entity];
      const pf = await getOrCreatePortfolio(sr, mv.owner_id);
      await creditBalance(sr, pf.id, field, mv.amount);
    }
    await audit(sr, mv.owner_id, {
      entity_type: 'CASH_MOVEMENT', entity_ref: mv.reference, legal_entity: mv.legal_entity,
      action: decision === 'CONFIRME' ? 'CASH_IN' : 'REJECT', status_from: 'EN_ATTENTE', status_to: decision,
    });

    return Response.json({ ok: true, status: decision });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}