// Contrôles d'accès communs aux fonctions backend de BOA Capital Connect.
// Chaque fonction commence par currentUser : un visiteur non connecté est refusé avant tout traitement.

/** Utilisateur de la requête, ou null si la requête n'est pas authentifiée. */
export async function currentUser(base44: any) {
  return base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
}

export const isAdmin = (user: any): boolean => user?.role === 'admin';

export const deny = (error: string, status = 403) => Response.json({ error }, { status });

export const unauthenticated = () => deny('Non authentifié', 401);

export const forbidden = (message = 'Accès refusé') => deny(message, 403);