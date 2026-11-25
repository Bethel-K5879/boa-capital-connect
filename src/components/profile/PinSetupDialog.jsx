import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Lock } from 'lucide-react';

/** Définition du PIN transactionnel (4 chiffres). */
export default function PinSetupDialog({ onClose, onDone }) {
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (pin.length !== 4) { setError("Le PIN doit comporter 4 chiffres."); return; }
    if (pin !== confirm) { setError("Les PIN ne correspondent pas."); return; }
    try {
      const { items } = await base44.entities.Portfolio.filter({}, { limit: 1 });
      if (items[0]) {
        await base44.entities.Portfolio.update(items[0].id, { pin_set: true });
      }
      onDone();
    } catch (e) {
      alert("Erreur: " + e.message);
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-sm max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <div className="w-12 h-12 rounded-xl bg-brand-blue-soft flex items-center justify-center mb-2">
            <Lock className="w-6 h-6 text-brand-blue" />
          </div>
          <DialogTitle className="text-brand-blue">Définir le PIN transactionnel</DialogTitle>
          <DialogDescription>Requis pour toute opération financière (ordre, souscription, arbitrage, mouvement de fonds).</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-xs">Nouveau PIN (4 chiffres)</Label>
            <Input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} className="mt-1 text-center text-lg tracking-widest" />
          </div>
          <div>
            <Label className="text-xs">Confirmer le PIN</Label>
            <Input type="password" inputMode="numeric" maxLength={4} value={confirm} onChange={(e) => setConfirm(e.target.value.replace(/\D/g, ""))} className="mt-1 text-center text-lg tracking-widest" />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
            🔒 Ne partagez jamais votre PIN. En production, il est validé côté serveur avec horodatage certifié.
          </div>
        </div>
        <DialogFooter className="flex-col-reverse sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Annuler</Button>
          <Button onClick={handleSubmit} className="w-full sm:w-auto bg-brand-blue hover:bg-brand-blue-deep">Définir le PIN</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}