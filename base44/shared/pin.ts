// PIN transactionnel : stocké uniquement sous forme d'empreinte salée (PBKDF2-SHA256), vérifié côté serveur.
import { audit } from "./ledger.ts";

const ITERATIONS = 100000;
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

function toHex(buf) {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex) {
  return new Uint8Array(hex.match(/.{2}/g).map((h) => parseInt(h, 16)));
}

async function hashPin(pin, saltHex) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: fromHex(saltHex), iterations: ITERATIONS },
    key,
    256
  );
  return toHex(bits);
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function pinError(error, status = 403) {
  return { error, status, code: "PIN" };
}

export function isValidPin(pin) {
  return typeof pin === "string" && /^\d{4}$/.test(pin);
}

async function findCredential(sr, uid) {
  const page = await sr.entities.PinCredential.filter({ owner_id: uid }, { limit: 1 });
  return page.items[0] || null;
}

export async function hasPin(sr, uid) {
  return !!(await findCredential(sr, uid));
}

/** Enregistre (ou remplace) le PIN de l'utilisateur. */
export async function savePin(sr, uid, pin) {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const data = { pin_hash: await hashPin(pin, salt), pin_salt: salt, failed_attempts: 0, locked_until: null };
  const cred = await findCredential(sr, uid);
  if (cred) await sr.entities.PinCredential.update(cred.id, data);
  else await sr.entities.PinCredential.create({ owner_id: uid, ...data });
}

/** Vérifie le PIN : null si correct, sinon une erreur. Blocage temporaire après 5 essais erronés. */
export async function checkPin(sr, uid, pin) {
  const cred = await findCredential(sr, uid);
  if (!cred) return pinError("Définissez d'abord votre PIN transactionnel dans Profil & Sécurité.");
  if (cred.locked_until && new Date(cred.locked_until) > new Date()) {
    return pinError(`PIN bloqué après trop d'essais. Réessayez dans ${LOCK_MINUTES} minutes.`, 423);
  }

  const ok = isValidPin(pin) && safeEqual(await hashPin(pin, cred.pin_salt), cred.pin_hash);
  if (ok) {
    if (cred.failed_attempts) await sr.entities.PinCredential.update(cred.id, { failed_attempts: 0, locked_until: null });
    return null;
  }

  const attempts = (cred.failed_attempts || 0) + 1;
  const locked = attempts >= MAX_ATTEMPTS;
  await sr.entities.PinCredential.update(cred.id, locked
    ? { failed_attempts: 0, locked_until: new Date(Date.now() + LOCK_MINUTES * 60000).toISOString() }
    : { failed_attempts: attempts });
  await audit(sr, uid, {
    entity_type: "PIN",
    entity_ref: cred.id,
    legal_entity: "TRANSVERSE",
    action: locked ? "LOCK" : "VERIFY_FAILED",
  });

  if (locked) return pinError(`PIN bloqué après ${MAX_ATTEMPTS} essais erronés. Réessayez dans ${LOCK_MINUTES} minutes.`, 423);
  return pinError(`PIN incorrect. ${MAX_ATTEMPTS - attempts} essai(s) restant(s).`);
}