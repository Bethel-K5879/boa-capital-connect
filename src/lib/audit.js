import { base44 } from '@/api/base44Client';

/**
 * Enregistre une entrée dans la piste d'audit immuable.
 * Aucune donnée sensible n'est loggée.
 */
export async function logAudit({ entity_type, entity_ref, legal_entity = "TRANSVERSE", action, status_from, status_to, details }) {
  try {
    await base44.entities.AuditLog.create({
      entity_type,
      entity_ref,
      legal_entity,
      action,
      status_from: status_from || null,
      status_to: status_to || null,
      details: details || "",
    });
  } catch (e) {
    console.error("Audit log failed", e);
  }
}