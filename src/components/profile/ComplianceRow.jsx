import React from 'react';
import { CheckCircle2 } from 'lucide-react';

/** Ligne de conformité vérifiée (ou en attente). */
export default function ComplianceRow({ icon: Icon, text, verified }) {
  return (
    <div className="flex items-center gap-2.5 text-sm">
      <Icon className={`w-4 h-4 shrink-0 ${verified ? "text-emerald-600" : "text-muted-foreground"}`} />
      <span className="flex-1">{text}</span>
      {verified ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <span className="text-xs text-muted-foreground">En attente</span>}
    </div>
  );
}