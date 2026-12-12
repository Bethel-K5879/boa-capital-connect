import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { invalidateCompanyData } from '@/lib/companyData';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Download, CheckCircle2 } from 'lucide-react';

const BATCH = 500;
const MAX_ROWS = 200000;

const DATASETS = {
  PRICES: {
    label: "Cours (historique des séances)",
    columns: ["symbol", "date", "close", "volume"],
    example: "SNTS;2026-12-11;3900;1250",
    help: "date en AAAA-MM-JJ ou JJ/MM/AAAA · close = cours de clôture en XOF · volume facultatif",
  },
  DIVIDENDS: {
    label: "Dividendes versés",
    columns: ["symbol", "fiscal_year", "net_amount", "payment_date"],
    example: "SNTS;2025;1740;2026-05-26",
    help: "net_amount = dividende net par action en XOF · payment_date facultative",
  },
  FINANCIALS: {
    label: "États financiers (par exercice)",
    columns: ["symbol", "fiscal_year", "revenue", "net_income", "equity", "total_assets", "net_debt", "shares_outstanding"],
    example: "SNTS;2025;1000000;300000;900000;2000000;100000;100000000",
    help: "montants en millions de XOF · shares_outstanding = nombre de titres · colonnes vides acceptées",
  },
  DOCUMENTS: {
    label: "Documents publiés (liens)",
    columns: ["symbol", "title", "doc_type", "fiscal_year", "published_at", "url"],
    example: "SNTS;États financiers 2025;ETATS_FINANCIERS;2025;2026-02-16;https://www.brvm.org/sites/default/files/exemple.pdf",
    help: "doc_type : RAPPORT_ANNUEL, ETATS_FINANCIERS, RAPPORT_SEMESTRIEL, RAPPORT_TRIMESTRIEL ou AUTRE · url en https",
  },
};

/** Lecture CSV simple : séparateur ; , ou tabulation, guillemets gérés. */
function parseCsv(text) {
  const clean = text.replace(/^﻿/, "");
  const first = clean.split(/\r?\n/, 1)[0] || "";
  const delim = [";", "\t", ","].map((d) => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let cur = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (quoted) {
      if (c === '"' && clean[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === delim) { cur.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && clean[i + 1] === "\n") i++;
      cur.push(cell); cell = "";
      if (cur.some((x) => x.trim() !== "")) rows.push(cur);
      cur = [];
    } else cell += c;
  }
  cur.push(cell);
  if (cur.some((x) => x.trim() !== "")) rows.push(cur);
  return rows;
}

const toIso = (v) => {
  const m = String(v ?? "").trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : String(v ?? "").trim();
};

/** Import administrateur d'un fichier CSV (cours, dividendes, états financiers, documents) pour une société. */
export default function CompanyDataImportDialog({ symbol, onClose, onImported }) {
  const [dataset, setDataset] = useState("PRICES");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const fileRef = useRef(null);
  const def = DATASETS[dataset];

  const downloadTemplate = () => {
    const blob = new Blob([`${def.columns.join(";")}\n${def.example.replace(/^SNTS/, symbol)}\n`], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `modele-${dataset.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  async function handleFile(file) {
    if (!file) return;
    setError(""); setResult(null);
    setBusy(true);
    try {
      const table = parseCsv(await file.text());
      if (table.length < 2) throw new Error("Le fichier est vide ou sans ligne de données.");
      const header = table[0].map((h) => h.trim().toLowerCase());
      for (const col of def.columns.filter((c) => c !== "symbol")) {
        if (!header.includes(col)) throw new Error(`Colonne manquante : ${col}`);
      }
      const rows = table.slice(1).map((cells) => {
        const r = Object.fromEntries(header.map((h, i) => [h, (cells[i] ?? "").trim()]));
        if (!r.symbol) r.symbol = symbol;
        for (const k of ["date", "payment_date", "published_at"]) if (r[k]) r[k] = toIso(r[k]);
        return r;
      });
      if (rows.length > MAX_ROWS) throw new Error(`Fichier trop volumineux (maximum ${MAX_ROWS.toLocaleString("fr-FR")} lignes).`);

      const total = { created: 0, skipped: 0, rejected: [], rejectedCount: 0 };
      for (let i = 0; i < rows.length; i += BATCH) {
        setProgress({ done: Math.min(i + BATCH, rows.length), total: rows.length });
        const { data } = await base44.functions.invoke("importCompanyData", { dataset, rows: rows.slice(i, i + BATCH) });
        total.created += data.created;
        total.skipped += data.skipped;
        total.rejectedCount += data.rejected_count;
        for (const rj of data.rejected) if (total.rejected.length < 10) total.rejected.push({ line: i + rj.line + 1, reason: rj.reason });
      }
      setResult(total);
      invalidateCompanyData(symbol);
      onImported?.();
    } catch (e) {
      setError(e?.response?.data?.error || e.message || "Import impossible");
    } finally {
      setBusy(false);
      setProgress(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-brand-blue">Importer des données · {symbol}</DialogTitle>
          <DialogDescription>
            Chargez un fichier CSV que vous avez le droit d'utiliser. Les lignes déjà présentes sont ignorées ; aucune donnée n'est récupérée automatiquement sur un site tiers.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label className="text-xs">Type de données</Label>
            <Select value={dataset} onValueChange={(v) => { setDataset(v); setResult(null); setError(""); }}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(DATASETS).map(([k, d]) => <SelectItem key={k} value={k}>{d.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Colonnes attendues</p>
            <p className="mt-1 font-mono break-words">{def.columns.join(" ; ")}</p>
            <p className="mt-1.5">{def.help}</p>
            <p className="mt-1.5">La colonne <span className="font-mono">symbol</span> peut être omise : la société affichée est alors utilisée.</p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={downloadTemplate} disabled={busy} className="sm:flex-1">
              <Download className="mr-1.5 h-4 w-4" /> Télécharger un modèle
            </Button>
            <Button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="bg-brand-blue hover:bg-brand-blue-deep sm:flex-1">
              <Upload className="mr-1.5 h-4 w-4" /> {busy ? "Import en cours…" : "Choisir un fichier CSV"}
            </Button>
            <input ref={fileRef} type="file" accept=".csv,text/csv,text/plain" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
          </div>

          {progress && (
            <p className="text-xs text-muted-foreground">Envoi : {progress.done.toLocaleString("fr-FR")} / {progress.total.toLocaleString("fr-FR")} lignes…</p>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
          {result && (
            <div className="space-y-1.5 rounded-lg border border-border p-3 text-sm">
              <p className="flex items-center gap-1.5 font-medium text-brand-green-text"><CheckCircle2 className="h-4 w-4" /> Import terminé</p>
              <p>{result.created.toLocaleString("fr-FR")} ligne(s) ajoutée(s) · {result.skipped.toLocaleString("fr-FR")} déjà présente(s) · {result.rejectedCount.toLocaleString("fr-FR")} refusée(s)</p>
              {result.rejected.length > 0 && (
                <ul className="list-disc pl-5 text-xs text-destructive">
                  {result.rejected.map((r) => <li key={r.line}>Ligne {r.line} : {r.reason}</li>)}
                </ul>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>Fermer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
