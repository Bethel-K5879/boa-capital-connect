import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { getOrCreatePortfolio, audit } from '../../shared/ledger.ts';
import { isValidPin, hasPin, savePin, checkPin } from '../../shared/pin.ts';
import { currentUser, unauthenticated } from '../../shared/guard.ts';

const UMOA_COUNTRIES = ["Côte d'Ivoire", "Sénégal", "Mali", "Burkina Faso", "Niger", "Togo", "Bénin", "Guinée-Bissau"];

function clean(value, max) {
  return String(value || "").trim().slice(0, max);
}

/**
 * Portefeuille de l'utilisateur : lecture/initialisation, soumission KYC, définition du PIN.
 * Le KYC exige les informations saisies par l'utilisateur et passe EN_COURS ; seul un administrateur peut le passer à VALIDE.
 */
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await currentUser(base44);
    if (!user) return unauthenticated();

    const body = await req.json().catch(() => ({}));
    const { action } = body;
    const sr = base44.asServiceRole;
    let portfolio = await getOrCreatePortfolio(sr, user.id);

    if (action === 'submit_kyc') {
      if (portfolio.kyc_status === 'VALIDE') return Response.json({ portfolio });
      const fullName = clean(body.full_name, 120);
      const idNumber = clean(body.id_number, 40);
      const country = clean(body.country, 40);
      if (fullName.length < 3) return Response.json({ error: 'Nom complet requis.' }, { status: 400 });
      if (idNumber.length < 5) return Response.json({ error: "Numéro de pièce d'identité requis." }, { status: 400 });
      if (!UMOA_COUNTRIES.includes(country)) return Response.json({ error: 'Pays de résidence invalide.' }, { status: 400 });

      portfolio = await sr.entities.Portfolio.update(portfolio.id, {
        kyc_status: 'EN_COURS',
        kyc_submitted_at: new Date().toISOString(),
        kyc_full_name: fullName,
        kyc_id_number: idNumber,
        kyc_country: country,
      });
      await audit(sr, user.id, { entity_type: 'KYC', entity_ref: portfolio.id, legal_entity: 'TRANSVERSE', action: 'SUBMIT', status_to: 'EN_COURS' });
    } else if (action === 'set_pin') {
      if (!isValidPin(body.pin)) return Response.json({ error: 'Le PIN doit comporter 4 chiffres.' }, { status: 400 });
      if (/^(\d)\1{3}$/.test(body.pin) || body.pin === '1234' || body.pin === '4321') {
        return Response.json({ error: 'PIN trop simple : évitez 1234 ou quatre chiffres identiques.' }, { status: 400 });
      }
      // Modification : l'ancien PIN est exigé
      if (await hasPin(sr, user.id)) {
        const pinErr = await checkPin(sr, user.id, body.current_pin);
        if (pinErr) return Response.json({ error: pinErr.error, code: pinErr.code }, { status: pinErr.status });
      }
      await savePin(sr, user.id, body.pin);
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