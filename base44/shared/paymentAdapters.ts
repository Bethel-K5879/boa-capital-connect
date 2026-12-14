/**
 * Prestataire de paiement Mobile Money (agrégateur ou opérateur en direct).
 *
 * Aucun adaptateur n'est branché pour l'instant : tant que PAYMENT_PROVIDER n'est pas défini et qu'un adaptateur
 * correspondant n'est pas enregistré ci-dessous, les dépôts restent en attente de validation par un administrateur
 * et le webhook refuse tout. Un dépôt n'est JAMAIS crédité sans confirmation du prestataire (vérifiée auprès de
 * ses serveurs) ou d'un administrateur.
 *
 * Pour brancher un prestataire : créer son adaptateur (createSession, parseWebhook, fetchStatus), l'ajouter à
 * ADAPTERS, puis définir les secrets de l'application : PAYMENT_PROVIDER, la clé d'API et le secret de
 * signature du webhook du prestataire, et APP_BASE_URL (adresse publique de l'application).
 */
export type SessionRequest = {
  reference: string;          // référence interne du dépôt (CashMovement.reference)
  amount: number;             // XOF, entier
  network: string;            // ORANGE_MONEY | MTN_MOMO | MOOV_MONEY | WAVE
  phone: string;              // numéro saisi par le client
  description: string;
  returnUrl: string;          // page de retour dans l'application
  webhookUrl: string;         // adresse de notification du prestataire
};
export type SessionResult = { redirectUrl: string; providerRef: string };
export type PaymentStatus = { status: 'SUCCESS' | 'FAILED' | 'PENDING'; amount: number; currency: string };

export interface PaymentAdapter {
  /** Domaines autorisés pour la redirection du client (https uniquement). */
  allowedHosts: string[];
  createSession(req: SessionRequest): Promise<SessionResult>;
  /** Vérifie la signature de la notification ; retourne la référence interne, ou null si invalide. */
  parseWebhook(headers: Headers, rawBody: string): Promise<{ reference: string } | null>;
  /** Interroge directement le prestataire : la notification seule ne suffit jamais pour créditer. */
  fetchStatus(providerRef: string, reference: string): Promise<PaymentStatus>;
}

const ADAPTERS: Record<string, PaymentAdapter> = {
  // ex. CINETPAY: cinetpayAdapter,  WAVE: waveAdapter, ...
};

export function getAdapter(): PaymentAdapter | null {
  const name = Deno.env.get('PAYMENT_PROVIDER') || '';
  return ADAPTERS[name] ?? null;
}

export const appBaseUrl = (): string => (Deno.env.get('APP_BASE_URL') || '').replace(/\/+$/, '');
