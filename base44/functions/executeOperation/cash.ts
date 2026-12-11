import { BALANCE_FIELDS, fail, positiveInt, getOrCreatePortfolio, audit, debitBalance } from "../../shared/ledger.ts";

const CHANNELS = ["MOBILE_MONEY", "VIREMENT", "MYBOA", "CARTE_VISA"];

/**
 * Mouvement espèces. Retrait : provision vérifiée et débit immédiat.
 * Dépôt : enregistré EN_ATTENTE, jamais crédité sans confirmation serveur.
 */
export async function cashMovement(sr, uid, b) {
  const field = BALANCE_FIELDS[b.wallet];
  if (!field) return fail("Compte espèces invalide.");
  if (!["CREDIT", "DEBIT"].includes(b.direction)) return fail("Sens du mouvement invalide.");
  if (!CHANNELS.includes(b.channel)) return fail("Canal invalide.");
  // Virement bancaire : coordonnées bancaires (RIB ou IBAN) obligatoires, dans les deux sens
  const isTransfer = b.channel === "VIREMENT";
  const bankAccount = String(b.bank_account || "").replace(/\s|-/g, "").toUpperCase();
  const bankName = String(b.bank_name || "").trim().slice(0, 80);
  if (isTransfer && !/^[A-Z0-9]{14,34}$/.test(bankAccount)) {
    return fail("Coordonnées bancaires invalides : renseignez un RIB ou un IBAN valide.");
  }
  const amount = positiveInt(b.amount);
  if (!amount) return fail("Montant invalide.");

  const isDebit = b.direction === "DEBIT";
  // Carte Visa : seuls les 4 derniers chiffres sont acceptés (référence). Le numéro complet et le CVV ne transitent jamais ici.
  const isCard = b.channel === "CARTE_VISA";
  const last4 = String(b.card_last4 || "");
  if (isCard && isDebit && !/^\d{4}$/.test(last4)) return fail("Indiquez les 4 derniers chiffres de la carte Visa.");
  const pf = await getOrCreatePortfolio(sr, uid);
  // Débit conditionnel atomique : deux retraits simultanés ne peuvent pas dépasser la provision
  if (isDebit && !(await debitBalance(sr, pf.id, field, amount))) {
    return fail("Provision insuffisante pour ce retrait.");
  }

  const ref = crypto.randomUUID();

  await sr.entities.CashMovement.create({
    owner_id: uid,
    reference: ref,
    legal_entity: b.wallet,
    direction: b.direction,
    amount,
    channel: b.channel,
    provider: String(b.provider || "").slice(0, 40),
    phone: String(b.phone || "").replace(/\D/g, "").slice(0, 15),
    ...(isTransfer ? { bank_account: bankAccount, bank_name: bankName } : {}),
    ...(isCard && /^\d{4}$/.test(last4) ? { card_last4: last4 } : {}),
    status: "EN_ATTENTE",
  });

  await audit(sr, uid, {
    entity_type: "CASH_MOVEMENT",
    entity_ref: ref,
    legal_entity: b.wallet,
    action: isDebit ? "CASH_OUT" : "CASH_IN_REQUEST",
    status_to: "EN_ATTENTE",
    details: `${isDebit ? "Retrait" : "Demande de dépôt"} ${amount} XOF via ${b.channel}`,
  });

  return { ref, status: "EN_ATTENTE", credited: false };
}