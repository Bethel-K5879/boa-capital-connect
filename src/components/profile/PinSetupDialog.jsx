import React, { useState } from 'react';
import { accountAction } from '@/lib/operations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Lock } from 'lucide-react';

const digitsOnly = (v) => v.replace(/\D/g, "");

/** Définition ou modification du PIN transactionnel (4 chiffres), enregistré et vérifié côté serveur. */
export default function PinSetupDialog({ hasPin, onClose, onDone }) {
  const [current, setCurrent] = useState("");
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit() {
    if (hasPin && current.length !== 4) { setError("Saisissez votre PIN actuel."); return; }
    if (pin.length !== 4) { setError("Le PIN doit comporter 4 chiffres."); return; }
    if (pin !== confirm) { setError("Les PIN ne correspondent pas."); return; }
    setSaving(true);
    setError("");
    try {
      await accountAction("set_pin", { pin, current_pin: hasPin ? current : undefined });
      onDone();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const field = (label, value, setter) => (
    <div>
      <Label className="text-xs">{label}</Label>
      <Input type="password" inputMode="numeric" maxLength={4} value={value} onChange={(e) => setter(digitsOnly(e.target.value))} className="mt-1 text-center text-lg tracking-widest" />
    </div>
  );

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-sm max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <div className="w-12 h-12 rounded-xl bg-brand-blue-soft flex items-center justify-center mb-2">
            <Lock className="w-6 h-6 text-brand-blue" />
          </div>
          <DialogTitle className="text-brand-blue">{hasPin ? "Modifier le PIN transactionnel" : "Définir le PIN transactionnel"}</DialogTitle>
          <DialogDescription>Requis pour toute opération financière (ordre, souscription, arbitrage, mouvement de fonds).</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {hasPin && field("PIN actuel", current, setCurrent)}
          {field("Nouveau PIN (4 chiffres)", pin, setPin)}
          {field("Confirmer le PIN", confirm, setConfirm)}
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
            Ne partagez jamais votre PIN. Il est stocké chiffré et bloqué 15 minutes après 5 essais erronés.
          </div>
        </div>
        <DialogFooter className="flex-col-reverse sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Annuler</Button>
          <Button onClick={handleSubmit} disabled={saving} className="w-full sm:w-auto bg-brand-blue hover:bg-brand-blue-deep">
            {saving ? "Enregistrement..." : hasPin ? "Modifier le PIN" : "Définir le PIN"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}