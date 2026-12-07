import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { currentUser, unauthenticated } from '../../shared/guard.ts';

const ENTITIES = ["Order", "Subscription", "Arbitrage", "Position", "CashMovement", "Portfolio", "AuditLog", "PinCredential"];

/** Supprime toutes les données d'un enregistrement (pagination des suppressions). */
async function purge(sr, entity, query) {
  for (let i = 0; i < 50; i++) {
    const res = await sr.entities[entity].deleteMany(query);
    if (!res?.has_more) return;
  }
}

/**
 * Suppression définitive du compte de l'utilisateur connecté : le compte lui-même, puis toutes ses données.
 * Seul l'utilisateur authentifié peut supprimer son propre compte.
 */
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    // Seul le titulaire de la session peut supprimer son propre compte
    const user = await currentUser(base44);
    if (!user) return unauthenticated();

    const { confirm } = await req.json().catch(() => ({}));
    if (confirm !== 'SUPPRIMER') return Response.json({ error: 'Confirmation requise.' }, { status: 400 });

    const sr = base44.asServiceRole;
    // Le compte d'abord : en cas d'échec, aucune donnée n'est perdue
    await sr.entities.User.delete(user.id);

    for (let i = 0; i < ENTITIES.length; i += 4) {
      await Promise.all(ENTITIES.slice(i, i + 4).map(async (entity) => {
        await purge(sr, entity, { owner_id: user.id });
        await purge(sr, entity, { created_by_id: user.id });
      }));
    }

    return Response.json({ deleted: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}