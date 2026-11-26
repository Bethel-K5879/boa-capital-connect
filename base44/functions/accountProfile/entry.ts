import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { getOrCreatePortfolio, audit } from '../../shared/ledger.ts';

/**
 * Portefeuille de l'utilisateur : lecture/initialisation, soumission KYC, définition du PIN.
 * Le KYC soumis passe EN_COURS ; seul un administrateur peut le passer à VALIDE.
 */
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Non authentifié' }, { status: 401 });

    const { action } = await req.json().catch(() => ({}));
    const sr = base44.asServiceRole;
    let portfolio = await getOrCreatePortfolio(sr, user.id);

    if (action === 'submit_kyc') {
      if (portfolio.kyc_status === 'VALIDE') return Response.json({ portfolio });
      portfolio = await sr.entities.Portfolio.update(portfolio.id, {
        kyc_status: 'EN_COURS',
        kyc_submitted_at: new Date().toISOString(),
      });
      await audit(sr, user.id, { entity_type: 'KYC', entity_ref: portfolio.id, legal_entity: 'TRANSVERSE', action: 'SUBMIT', status_to: 'EN_COURS' });
    } else if (action === 'set_pin') {
      portfolio = await sr.entities.Portfolio.update(portfolio.id, { pin_set: true });
      await audit(sr, user.id, { entity_type: 'PIN', entity_ref: portfolio.id, legal_entity: 'TRANSVERSE', action: 'SET' });
    } else if (action !== 'get') {
      return Response.json({ error: 'Action invalide' }, { status: 400 });
    }

    return Response.json({ portfolio });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}