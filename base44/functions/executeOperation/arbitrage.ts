import { fail, positiveInt, getOrCreatePortfolio, audit, debitBalance, creditBalance } from "../../shared/ledger.ts";

/** Arbitrage SGI ⇄ SGO : provision du compte source vérifiée, transfert de soldes côté serveur. */
export async function arbitrage(sr, uid, b) {
  if (!["OPCVM_VERS_TITRES", "TITRES_VERS_OPCVM"].includes(b.direction)) return fail("Sens d'arbitrage invalide.");
  const amount = positiveInt(b.amount);
  if (!amount) return fail("Montant invalide.");

  const toTitres = b.direction === "OPCVM_VERS_TITRES";
  const source = toTitres ? "SGO" : "SGI";
  const dest = toTitres ? "SGI" : "SGO";

  let fund = null;
  if (toTitres && typeof b.fund_id === "string" && b.fund_id) {
    fund = await sr.entities.Fund.get(b.fund_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
  }

  const pf = await getOrCreatePortfolio(sr, uid);
  const sourceField = toTitres ? "sgo_cash_balance" : "sgi_cash_balance";
  const destField = toTitres ? "sgi_cash_balance" : "sgo_cash_balance";

  // Débit conditionnel atomique du compte source : pas de double arbitrage concurrent
  if (!(await debitBalance(sr, pf.id, sourceField, amount))) {
    return fail("Provision insuffisante sur le compte source.");
  }

  const ref = crypto.randomUUID();
  await sr.entities.Arbitrage.create({
    owner_id: uid, arbitrage_ref: ref, direction: b.direction,
    source_entity: source, destination_entity: dest,
    fund_isin: fund?.isin || null, fund_name: fund?.name || null,
    amount, status: "EXECUTE", idempotency_key: crypto.randomUUID(),
  });
  await audit(sr, uid, { entity_type: "ARBITRAGE", entity_ref: ref, legal_entity: "TRANSVERSE", action: "CREATE", status_to: "VALIDE_PRE_TRADE", details: `Arbitrage ${b.direction} ${amount} XOF` });
  await audit(sr, uid, { entity_type: "ARBITRAGE", entity_ref: ref, legal_entity: "TRANSVERSE", action: "EXECUTE", status_from: "VALIDE_PRE_TRADE", status_to: "EXECUTE" });

  await creditBalance(sr, pf.id, destField, amount);

  return { ref, status: "EXECUTE" };
}