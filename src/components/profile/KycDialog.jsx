import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { accountAction } from '@/lib/operations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

const UMOA_COUNTRIES = ["Côte d'Ivoire", "Sénégal", "Mali", "Burkina Faso", "Niger", "Togo", "Bénin", "Guinée-Bissau"];

/** Soumission KYC digitalisée (conformité LCB-FT). */
export default function KycDialog({ portfolio, onClose, onDone }) {
  const [fullName, setFullName] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [country, setCountry] = useState("Côte d'Ivoire");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      // Soumission → statut EN_COURS posé côté serveur ; validation réservée à un administrateur
      await accountAction("submit_kyc");
      await base44.auth.updateMe({ full_name: fullName || undefined });
      onDone();
    } catch (e) {
      alert("Erreur: " + e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-brand-blue">KYC digitalisé</DialogTitle>
          <DialogDescription>Conformité LCB-FT · AMF-UMOA · CENTIF nationales</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-xs">Nom complet</Label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nom et prénom" className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Numéro de pièce d'identité</Label>
            <Input value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder="CNI / Passeport" className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Pays de résidence (UMOA)</Label>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger className="w-full mt-1">
                <SelectValue placeholder="Sélectionner un pays" />
              </SelectTrigger>
              <SelectContent>
                {UMOA_COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
            📋 Les documents justificatifs (CNI, justificatif de domicile) seront demandés dans le flux complet.
            Vérification CENTIF et validation AMF-UMOA.
          </div>
        </div>
        <DialogFooter className="flex-col-reverse sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Annuler</Button>
          <Button onClick={handleSubmit} disabled={submitting} className="w-full sm:w-auto bg-brand-blue hover:bg-brand-blue-deep">Soumettre le KYC</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}