import { fail, positiveInt, round4, getOrCreatePortfolio, audit, applyPosition, findOwned } from "../../shared/ledger.ts";

const PAYMENT_METHODS = ["MOBILE_MONEY", "VIREMENT_BANCAIRE"];

/** Souscription / rachat SGO : VL lue côté serveur, contrôle provision/parts. */
export async function fundOperation(sr, uid, b) {
  if (!["SOUSCRIPTION", "RACHAT"].includes(b.operation)) return fail("Opération invalide.");
  if (!PAYMENT_METHODS.includes(b.payment_method)) return fail("Moyen de paiement invalide.");
  const amount = positiveInt(b.amount);
  if (!amount) return fail("Montant invalide.");
  if (typeof b.fund_id !== "string" || !b.fund_id) return fail("Fonds manquant.");

  const fund = await sr.entities.Fund.get(b.fund_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
  if (!fund || fund.is_active === false || !fund.vl) return fail("Fonds introuvable.", 404);

  const isSub = b.operation === "SOUSCRIPTION";
  const shares = amount / fund.vl;
  const pf = await getOrCreatePortfolio(sr, uid);
  if (amount > (pf.sgo_cash_balance || 0) && isSub) return fail("Provision insuffisante sur le compte SGO. Effectuez un dépôt au préalable.");
  if (!isSub) {
    const pos = await findOwned(sr, "Position", uid, { instrument_symbol: fund.isin, legal_entity: "SGO" });
    if (!pos || (pos.quantity || 0) < shares) return fail("Parts insuffisantes pour ce rachat.");
  }

  const settlement = new Date();
  settlement.setDate(settlement.getDate() + (fund.settlement_delay_days || 2));
  const settlementDate = settlement.toISOString().split("T")[0];
  const ref = crypto.randomUUID();

  await sr.entities.Subscription.create({
    owner_id: uid, subscription_ref: ref, legal_entity: "SGO", fund_id: fund.id,
    fund_isin: fund.isin, fund_name: fund.name, operation: b.operation,
    payment_method: b.payment_method, amount, shares: round4(shares), vl_applied: fund.vl,
    status: "TRANSMIS", idempotency_key: crypto.randomUUID(), settlement_date: settlementDate,
  });
  await audit(sr, uid, { entity_type: "SUBSCRIPTION", entity_ref: ref, legal_entity: "SGO", action: "CREATE", status_to: "VALIDE_PRE_TRADE", details: `${b.operation} ${amount} XOF sur ${fund.isin} — ${shares.toFixed(4)} parts` });
  await audit(sr, uid, { entity_type: "SUBSCRIPTION", entity_ref: ref, legal_entity: "SGO", action: "TRANSMIT", status_from: "VALIDE_PRE_TRADE", status_to: "TRANSMIS" });

  await sr.entities.Portfolio.update(pf.id, { sgo_cash_balance: Math.max(0, (pf.sgo_cash_balance || 0) + (isSub ? -amount : amount)) });
  await applyPosition(sr, uid, {
    instrument_type: "OPCVM", legal_entity: "SGO", symbol: fund.isin, name: fund.name,
    buy: isSub, qty: shares, amount, price: fund.vl,
  });

  return { ref, shares, settlementDate, status: "TRANSMIS" };
}