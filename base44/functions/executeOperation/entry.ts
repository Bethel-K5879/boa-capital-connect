import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { cashMovement } from './cash.ts';
import { placeOrder } from './order.ts';
import { fundOperation } from './subscription.ts';
import { arbitrage } from './arbitrage.ts';
import { checkPin } from '../../shared/pin.ts';
import { currentUser, unauthenticated } from '../../shared/guard.ts';

const HANDLERS = {
  CASH: cashMovement,
  ORDER: placeOrder,
  SUBSCRIPTION: fundOperation,
  ARBITRAGE: arbitrage,
};

/** Point d'entrée unique des opérations financières : contrôles et soldes appliqués côté serveur. */
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    // Toute opération est rattachée au titulaire de la session (user.id), jamais à un identifiant envoyé par l'appelant
    const user = await currentUser(base44);
    if (!user) return unauthenticated();

    const body = await req.json().catch(() => ({}));
    const handler = HANDLERS[body.type];
    if (!handler) return Response.json({ error: "Type d'opération invalide" }, { status: 400 });

    // PIN transactionnel vérifié côté serveur avant toute opération
    const pinErr = await checkPin(base44.asServiceRole, user.id, body.pin);
    if (pinErr) return Response.json({ error: pinErr.error, code: pinErr.code }, { status: pinErr.status });

    const result = await handler(base44.asServiceRole, user.id, body);
    if (result.error) return Response.json({ error: result.error }, { status: result.status || 400 });
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}