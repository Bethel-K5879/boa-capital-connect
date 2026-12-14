import { BALANCE_FIELDS, getOrCreatePortfolio, audit, creditBalance } from './ledger.ts';

/**
 * Règlement d'un dépôt EN_ATTENTE : confirmation (crédit du compte) ou rejet.
 * Réservation atomique : un dépôt ne peut être réglé qu'une seule fois, même si l'administrateur
 * et le prestataire de paiement le confirment en même temps. Retourne false si déjà réglé.
 */
export async function settleDeposit(sr: any, mv: any, decision: 'CONFIRME' | 'REJETE', source: string): Promise<boolean> {
  const claim = await sr.entities.CashMovement.updateMany(
    { id: mv.id, status: 'EN_ATTENTE' },
    { $set: { status: decision } }
  );
  if (!claim?.updated) return false;

  if (decision === 'CONFIRME') {
    const field = BALANCE_FIELDS[mv.legal_entity];
    const pf = await getOrCreatePortfolio(sr, mv.owner_id);
    await creditBalance(sr, pf.id, field, mv.amount);
  }
  await audit(sr, mv.owner_id, {
    entity_type: 'CASH_MOVEMENT', entity_ref: mv.reference, legal_entity: mv.legal_entity,
    action: decision === 'CONFIRME' ? 'CASH_IN' : 'REJECT', status_from: 'EN_ATTENTE', status_to: decision,
    details: source,
  });
  return true;
}
