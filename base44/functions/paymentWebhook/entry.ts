import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { settleDeposit } from '../../shared/deposits.ts';
import { getAdapter } from '../../shared/paymentAdapters.ts';

/**
 * Notification du prestataire de paiement. Aucune authentification utilisateur : la sécurité repose sur
 *  1) la signature de la notification (vérifiée par l'adaptateur),
 *  2) une nouvelle interrogation du prestataire, qui seule fait foi,
 *  3) la concordance exacte du montant et de la devise (XOF),
 *  4) le règlement atomique (un dépôt n'est crédité qu'une fois).
 * Sans adaptateur configuré, la fonction refuse tout.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const adapter = getAdapter();
    if (!adapter) return Response.json({ error: 'Prestataire non configuré' }, { status: 501 });

    const raw = await req.text();
    const evt = await adapter.parseWebhook(req.headers, raw);
    if (!evt) return Response.json({ error: 'Signature invalide' }, { status: 401 });

    const base44 = createClientFromRequest(req);
    const sr = base44.asServiceRole;
    const { items } = await sr.entities.CashMovement.filter({ reference: evt.reference }, { limit: 1 });
    const mv = items[0];
    if (!mv || mv.direction !== 'CREDIT' || mv.channel !== 'MOBILE_MONEY') return Response.json({ error: 'Dépôt introuvable' }, { status: 404 });
    if (mv.status !== 'EN_ATTENTE') return Response.json({ ok: true, status: mv.status }); // déjà réglé : notification rejouée

    const remote = await adapter.fetchStatus(mv.provider_ref || '', mv.reference);
    if (remote.status === 'PENDING') return Response.json({ ok: true, status: 'EN_ATTENTE' });

    if (remote.status === 'SUCCESS') {
      if (remote.currency !== 'XOF' || remote.amount !== mv.amount) {
        // Montant différent de la demande : aucun crédit automatique, revue par un administrateur
        return Response.json({ error: 'Montant ou devise incohérent' }, { status: 409 });
      }
      await settleDeposit(sr, mv, 'CONFIRME', 'Confirmation du prestataire de paiement');
      return Response.json({ ok: true, status: 'CONFIRME' });
    }

    await settleDeposit(sr, mv, 'REJETE', 'Paiement échoué ou annulé chez le prestataire');
    return Response.json({ ok: true, status: 'REJETE' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
