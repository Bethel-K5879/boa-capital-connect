// Logique commune aux opérations financières : portefeuille, positions, piste d'audit.
// Toutes les écritures passent par le service role ; chaque enregistrement porte owner_id.

export const BALANCE_FIELDS = { SGI: "sgi_cash_balance", SGO: "sgo_cash_balance" };

export function fail(error, status = 400) {
  return { error, status };
}

export function positiveInt(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function round4(n) {
  return parseFloat(Number(n).toFixed(4));
}

/** Enregistrement de l'utilisateur (owner_id, puis repli sur les anciens enregistrements créés par lui). */
export async function findOwned(sr, entity, uid, extra = {}) {
  const own = await sr.entities[entity].filter({ ...extra, owner_id: uid }, { limit: 1 });
  if (own.items[0]) return own.items[0];
  const legacy = await sr.entities[entity].filter({ ...extra, created_by_id: uid }, { limit: 1 });
  const rec = legacy.items[0];
  if (!rec) return null;
  await sr.entities[entity].update(rec.id, { owner_id: uid });
  return { ...rec, owner_id: uid };
}

export async function getOrCreatePortfolio(sr, uid) {
  const existing = await findOwned(sr, "Portfolio", uid);
  if (existing) return existing;
  // Aucun solde fictif ; KYC non soumis tant que l'utilisateur ne l'a pas déposé
  return await sr.entities.Portfolio.create({
    owner_id: uid,
    label: "Portefeuille principal",
    sgi_cash_balance: 0,
    sgo_cash_balance: 0,
    kyc_status: "NON_SOUMIS",
    pin_set: false,
    two_fa_enabled: false,
  });
}

export async function audit(sr, uid, entry) {
  await sr.entities.AuditLog.create({ ...entry, owner_id: uid, details: entry.details || "" });
}

/** Met à jour (ou crée) la position après un achat/une vente. */
export async function applyPosition(sr, uid, { instrument_type, legal_entity, symbol, name, buy, qty, amount, price }) {
  const pos = await findOwned(sr, "Position", uid, { instrument_symbol: symbol, legal_entity });
  if (pos) {
    const current = pos.quantity || 0;
    if (buy) {
      const newQty = current + qty;
      await sr.entities.Position.update(pos.id, {
        quantity: round4(newQty),
        average_cost: Math.round(((pos.average_cost || 0) * current + amount) / newQty),
        current_price: price,
        valuation: Math.round(newQty * price),
      });
    } else {
      const newQty = Math.max(0, current - qty);
      await sr.entities.Position.update(pos.id, {
        quantity: round4(newQty),
        current_price: price,
        valuation: Math.round(newQty * price),
      });
    }
  } else if (buy) {
    await sr.entities.Position.create({
      owner_id: uid,
      instrument_type,
      legal_entity,
      instrument_symbol: symbol,
      instrument_name: name,
      quantity: round4(qty),
      average_cost: Math.round(amount / qty),
      current_price: price,
      valuation: Math.round(qty * price),
    });
  }
}