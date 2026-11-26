import { fail, positiveInt, getOrCreatePortfolio, audit, applyPosition, findOwned } from "../../shared/ledger.ts";

const ORDER_TYPES = ["MARCHE", "LIMITE", "A_SEUIL", "A_PLAGE"];

/** Ordre SGI : cours lu côté serveur, contrôle provision/position, exécution simulée. */
export async function placeOrder(sr, uid, b) {
  if (!["ACHAT", "VENTE"].includes(b.side)) return fail("Sens d'ordre invalide.");
  if (!ORDER_TYPES.includes(b.order_type)) return fail("Type d'ordre invalide.");
  const qty = positiveInt(b.quantity);
  if (!qty) return fail("Quantité invalide.");
  if (typeof b.symbol !== "string" || !b.symbol) return fail("Titre manquant.");

  const { items } = await sr.entities.Security.filter({ symbol: b.symbol }, { limit: 1 });
  const security = items[0];
  if (!security || security.is_active === false) return fail("Titre introuvable.", 404);

  const isMarket = b.order_type === "MARCHE";
  const limitPrice = isMarket ? null : positiveInt(b.limit_price);
  if (!isMarket && !limitPrice) return fail("Prix limite invalide.");
  const isBuy = b.side === "ACHAT";
  // Exécution toujours au cours serveur ; un ordre limité n'est exécuté que s'il est exécutable à ce cours
  const execPrice = security.last_price;
  if (!Number.isInteger(execPrice) || execPrice <= 0) return fail("Cours indisponible pour ce titre.");
  if (!isMarket && (isBuy ? limitPrice < execPrice : limitPrice > execPrice)) {
    return fail(`Prix limite non atteint : le cours actuel est de ${execPrice} XOF.`);
  }
  const estAmt = qty * execPrice;

  const pf = await getOrCreatePortfolio(sr, uid);
  if (isBuy && estAmt > (pf.sgi_cash_balance || 0)) return fail("Provision insuffisante sur le compte espèces SGI.");
  if (!isBuy) {
    const pos = await findOwned(sr, "Position", uid, { instrument_symbol: security.symbol, legal_entity: "SGI" });
    if (!pos || (pos.quantity || 0) < qty) return fail("Position insuffisante pour la vente.");
  }

  const ref = crypto.randomUUID();
  await sr.entities.Order.create({
    owner_id: uid, order_ref: ref, legal_entity: "SGI", account_id: "CT-DEMO-001",
    instrument_symbol: security.symbol, instrument_name: security.name,
    side: b.side, order_type: b.order_type, quantity: qty, limit_price: limitPrice,
    estimated_amount: estAmt, status: "EXECUTE", idempotency_key: crypto.randomUUID(),
    transmitted_at: new Date().toISOString(),
  });
  await audit(sr, uid, { entity_type: "ORDER", entity_ref: ref, legal_entity: "SGI", action: "CREATE", status_to: "VALIDE_PRE_TRADE", details: `${b.side} ${qty} ${security.symbol} type=${b.order_type}` });
  await audit(sr, uid, { entity_type: "ORDER", entity_ref: ref, legal_entity: "SGI", action: "EXECUTE", status_from: "VALIDE_PRE_TRADE", status_to: "EXECUTE" });

  await sr.entities.Portfolio.update(pf.id, { sgi_cash_balance: (pf.sgi_cash_balance || 0) + (isBuy ? -estAmt : estAmt) });
  await applyPosition(sr, uid, {
    instrument_type: "ACTION", legal_entity: "SGI", symbol: security.symbol, name: security.name,
    buy: isBuy, qty, amount: estAmt, price: security.last_price,
  });

  return { ref, status: "EXECUTE" };
}