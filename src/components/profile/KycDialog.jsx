import React, { useState } from 'react';
import { accountAction } from '@/lib/operations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

const UMOA_COUNTRIES = ["Côte d'Ivoire", "Sénégal", "Mali", "Burkina Faso", "Niger", "Togo", "Bénin", "Guinée-Bissau"];

/** Soumission KYC digitalisée (conformité LCB-FT). */
export default function KycDialog({ portfolio, onClose, onDone }) {
  const [fullName, setFullName] = useState(portfolio?.kyc_full_name || "");
  const [idNumber, setIdNumber] = useState(portfolio?.kyc_id_number || "");
  const [country, setCountry] = useState(portfolio?.kyc_country || "Côte d'Ivoire");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const locked = portfolio?.kyc_status === "VALIDE";

  async function handleSubmit() {
    if (fullName.trim().length < 3) { setError("Saisissez votre nom complet."); return; }
    if (idNumber.trim().length < 5) { setError("Saisissez le numéro de votre pièce d'identité."); return; }
    setSubmitting(true);
    setError("");
    try {
      // Informations saisies par l'utilisateur → statut EN_COURS ; validation réservée à un administrateur
      await accountAction("submit_kyc", { full_name: fullName, id_number: idNumber, country });
      onDone();
    } catch (e) {
      setError(e.message);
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
            <Input value={fullName} disabled={locked} onChange={(e) => setFullName(e.target.value)} placeholder="Nom et prénom" className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Numéro de pièce d'identité</Label>
            <Input value={idNumber} disabled={locked} onChange={(e) => setIdNumber(e.target.value)} placeholder="CNI / Passeport" className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Pays de résidence (UMOA)</Label>
            <Select value={country} onValueChange={setCountry} disabled={locked}>
              <SelectTrigger className="w-full mt-1">
                <SelectValue placeholder="Sélectionner un pays" />
              </SelectTrigger>
              <SelectContent>
                {UMOA_COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
            📋 Les documents justificatifs (CNI, justificatif de domicile) seront demandés dans le flux complet.
            Vérification CENTIF et validation AMF-UMOA.
          </div>
        </div>
        <DialogFooter className="flex-col-reverse sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Annuler</Button>
          {!locked && (
            <Button onClick={handleSubmit} disabled={submitting} className="w-full sm:w-auto bg-brand-blue hover:bg-brand-blue-deep">
              {submitting ? "Envoi..." : "Soumettre le KYC"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}