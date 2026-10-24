/**
 * Normalisation des transactions (SGI, SGO, arbitrage) pour l'historique.
 * Chaque transaction est ramenée à une forme unique : { id, kind, title, subtitle, amount, status, legal_entity, date }.
 * La date retenue est la date métier de l'opération (transmission de l'ordre, date de règlement de la souscription),
 * avec repli sur la date de création de l'enregistrement.
 */

import { paymentMethodLabels } from '@/lib/payments';

export const FUND_TYPES = ["MONETAIRE", "OBLIGATAIRE", "ACTIONS", "DIVERSIFIE"];

export const fundTypeLabels = {
  MONETAIRE: "Monétaire",
  OBLIGATAIRE: "Obligataire",
  ACTIONS: "Actions",
  DIVERSIFIE: "Diversifié",
};

const sideLabels = { ACHAT: "Achat", VENTE: "Vente" };
const operationLabels = { SOUSCRIPTION: "Souscription", RACHAT: "Rachat" };

/** Vrai si la date porte une heure (et non une simple date). */
export function hasTime(date) {
  return typeof date === "string" && date.includes("T");
}

function normalize(record, kind, title, subtitle, amount, legalEntity, date) {
  return {
    id: record.id,
    kind,
    title,
    subtitle,
    amount,
    status: record.status,
    legal_entity: legalEntity,
    date: date || record.created_date,
  };
}

export function fromOrder(order) {
  return normalize(
    order,
    "Ordre",
    `${sideLabels[order.side] || order.side} ${order.instrument_symbol}`,
    `${order.quantity} titres · ${order.instrument_name || ""}`,
    order.estimated_amount,
    "SGI",
    order.transmitted_at
  );
}

export function fromSubscription(sub) {
  const label = operationLabels[sub.operation] || sub.operation;
  const parts = `${sub.fund_isin} · ${sub.shares ? sub.shares.toFixed(4) : "—"} parts`;
  const method = paymentMethodLabels[sub.payment_method];
  return normalize(
    sub,
    label,
    sub.fund_name,
    method ? `${parts} · ${method}` : parts,
    sub.amount,
    "SGO",
    sub.settlement_date
  );
}

export function fromArbitrage(arb) {
  return normalize(
    arb,
    "Arbitrage",
    arb.fund_name || "Transfert de valeur",
    `${arb.source_entity} → ${arb.destination_entity}`,
    arb.amount,
    "TRANSVERSE",
    arb.created_date
  );
}

export function sortByDateDesc(transactions) {
  return [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
}