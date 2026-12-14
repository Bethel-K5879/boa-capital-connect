import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { currentUser, unauthenticated } from '../../shared/guard.ts';
import { getAdapter, appBaseUrl } from '../../shared/paymentAdapters.ts';

/**
 * Après la création d'un dépôt Mobile Money (EN_ATTENTE), ouvre une session de paiement chez le prestataire
 * et renvoie l'adresse du portail vers laquelle rediriger le client. Sans prestataire configuré :
 * { configured: false } et l'application garde le parcours manuel (validation par un administrateur).
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await currentUser(base44);
    if (!user) return unauthenticated();

    const { reference } = await req.json().catch(() => ({}));
    if (typeof reference !== 'string' || !reference) return Response.json({ error: 'reference requise' }, { status: 400 });

    const adapter = getAdapter();
    const base = appBaseUrl();
    if (!adapter || !base) return Response.json({ configured: false });

    const sr = base44.asServiceRole;
    const { items } = await sr.entities.CashMovement.filter({ reference, owner_id: user.id }, { limit: 1 });
    const mv = items[0];
    if (!mv) return Response.json({ error: 'Dépôt introuvable' }, { status: 404 });
    if (mv.direction !== 'CREDIT' || mv.channel !== 'MOBILE_MONEY' || mv.status !== 'EN_ATTENTE') {
      return Response.json({ error: "Ce dépôt n'est pas en attente de paiement" }, { status: 400 });
    }

    const session = await adapter.createSession({
      reference: mv.reference,
      amount: mv.amount,
      network: mv.provider,
      phone: mv.phone,
      description: `Dépôt compte ${mv.legal_entity} BOA Capital`,
      returnUrl: `${base}/payment/return?ref=${encodeURIComponent(mv.reference)}`,
      webhookUrl: `${base}/functions/paymentWebhook`,
    });

    // La redirection ne doit mener que vers un domaine https autorisé du prestataire
    let host = '';
    try {
      const u = new URL(session.redirectUrl);
      if (u.protocol === 'https:') host = u.hostname;
    } catch { /* adresse invalide */ }
    if (!host || !adapter.allowedHosts.some((h) => host === h || host.endsWith(`.${h}`))) {
      return Response.json({ error: 'Redirection refusée : adresse du prestataire inattendue' }, { status: 502 });
    }

    await sr.entities.CashMovement.update(mv.id, { provider_ref: session.providerRef });
    return Response.json({ configured: true, redirect_url: session.redirectUrl });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
