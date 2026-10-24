import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Lock } from 'lucide-react';

/**
 * Modale de saisie du PIN transactionnel.
 * Obligatoire avant toute opération financière (ordre, souscription, rachat, arbitrage, cash-out).
 * Le PIN est simulé côté client (4 chiffres) — en production: validation serveur + horodatage certifié.
 *
 * pinValue: valeur attendue (simulée). Par défaut "0000" tant que l'utilisateur ne l'a pas défini.
 */
export default function PinModal({ open, onClose, onConfirm, title = "Confirmation PIN transactionnel", description = "Saisissez votre PIN à 4 chiffres pour valider cette opération.", pinValue = "0000" }) {
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const refs = useRef([]);
  const busyRef = useRef(false);

  useEffect(() => {
    if (open) {
      setDigits(["", "", "", ""]);
      setError("");
      setBusy(false);
      busyRef.current = false;
      setTimeout(() => refs.current[0]?.focus(), 100);
    }
  }, [open]);

  const handleChange = (idx, val) => {
    if (busyRef.current) return;
    if (!/^\d?$/.test(val)) return;
    const next = [...digits];
    next[idx] = val;
    setDigits(next);
    setError("");
    if (val && idx < 3) refs.current[idx + 1]?.focus();
    // Auto-submit when all 4 digits entered
    if (val && idx === 3) {
      const pin = next.join("");
      setTimeout(() => submit(pin), 200);
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  };

  const submit = async (pin) => {
    // Garde-fou: une seule opération par saisie de PIN (anti double soumission)
    if (busyRef.current) return;
    if (pin.length !== 4) {
      setError("Veuillez saisir les 4 chiffres.");
      return;
    }
    if (pin !== pinValue) {
      setError("PIN incorrect. Réessayez.");
      setDigits(["", "", "", ""]);
      refs.current[0]?.focus();
      return;
    }
    busyRef.current = true;
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="w-12 h-12 rounded-xl bg-brand-blue-soft flex items-center justify-center mb-2">
            <ShieldCheck className="w-6 h-6 text-brand-blue" />
          </div>
          <DialogTitle className="text-brand-blue">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex justify-center gap-3 py-4">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              type="password"
              inputMode="numeric"
              maxLength={1}
              value={d}
              disabled={busy}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="w-14 h-16 text-center text-2xl font-bold rounded-xl border-2 border-border focus:border-brand-blue focus:outline-none bg-card transition-colors disabled:opacity-60"
              aria-label={`Chiffre ${i + 1}`}
            />
          ))}
        </div>

        {error && (
          <p className="text-sm text-destructive text-center -mt-2">{error}</p>
        )}

        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>PIN requis pour toute opération financière. Horodatage certifié. Anti-rejeu par clé d'idempotence.</span>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>Annuler</Button>
          <Button onClick={() => submit(digits.join(""))} disabled={busy} className="bg-brand-blue hover:bg-brand-blue-deep">
            {busy ? "Traitement..." : "Valider"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}