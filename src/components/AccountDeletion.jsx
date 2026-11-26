import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertTriangle, Trash2 } from 'lucide-react';

export default function AccountDeletion() {
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    if (confirmText !== "SUPPRIMER") return;
    setBusy(true);
    try {
      await base44.entities.Order.deleteMany({});
      await base44.entities.Subscription.deleteMany({});
      await base44.entities.Arbitrage.deleteMany({});
      await base44.entities.Position.deleteMany({});
      await base44.entities.CashMovement.deleteMany({});
      await base44.entities.Portfolio.deleteMany({});
      await base44.entities.AuditLog.deleteMany({});
      await base44.auth.logout("/login");
    } catch (e) {
      alert("Erreur lors de la suppression : " + e.message);
      setBusy(false);
    }
  }

  return (
    <>
      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base text-destructive flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Zone de danger
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            La suppression de votre compte efface définitivement toutes vos données :
            portefeuille, positions, ordres, souscriptions et historique. Cette action est{" "}
            <span className="font-semibold text-destructive">irréversible</span>.
          </p>
          <Button variant="destructive" onClick={() => setOpen(true)} className="select-none">
            <Trash2 className="w-4 h-4" /> Supprimer mon compte
          </Button>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Confirmer la suppression
            </DialogTitle>
            <DialogDescription>
              Vous êtes sur le point de supprimer définitivement votre compte et toutes les données associées.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <ul className="text-sm space-y-1.5 text-muted-foreground list-disc pl-5">
              <li>Vos positions et portefeuilles seront effacés.</li>
              <li>L'historique des ordres, souscriptions et arbitrages sera supprimé.</li>
              <li>Cette action est <span className="font-semibold text-destructive">irréversible</span> et ne peut être annulée.</li>
            </ul>
            <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-3 text-sm">
              Pour confirmer, saisissez <span className="font-bold text-destructive">SUPPRIMER</span> ci-dessous.
            </div>
            <input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="SUPPRIMER"
              className="w-full px-3 py-2 rounded-md border border-input bg-transparent text-sm"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>Annuler</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={busy || confirmText !== "SUPPRIMER"}>
              {busy ? "Suppression..." : "Supprimer définitivement"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}