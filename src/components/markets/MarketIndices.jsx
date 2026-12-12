import React, { useEffect, useState } from 'react';
import { INDEX_DEFS, loadIndices, referenceIndices } from '@/lib/marketIndices';
import { formatPercent } from '@/lib/finance';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

const fmtValue = (v) => (v == null ? "—" : v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

/**
 * Bandeau des indices BRVM (Composite, BRVM 30, Prestige, Principal), affiché en ligne
 * en tête du marché des actions pour situer d'emblée les zones du marché.
 */
export default function MarketIndices() {
  const [state, setState] = useState(() => referenceIndices());

  useEffect(() => {
    let active = true;
    loadIndices()
      .then((data) => { if (active) setState({ ...data, isReference: false }); })
      .catch(() => {}); // BRVM injoignable : on garde les valeurs de référence
    return () => { active = false; };
  }, []);

  return (
    <section aria-label="Indices BRVM">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {INDEX_DEFS.map((def) => {
          const idx = state.byCode[def.code] || referenceIndices().byCode[def.code];
          const change = idx?.change_pct ?? 0;
          const up = change > 0;
          const down = change < 0;
          return (
            <div key={def.code} className="rounded-xl border border-border bg-card p-3 sm:p-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{def.label}</p>
              <p className="tnum mt-1 font-display text-xl font-medium leading-tight sm:text-2xl">{fmtValue(idx?.value)}</p>
              <span
                className={`tnum mt-1.5 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${up ? "bg-brand-green-soft text-brand-green-text" : down ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}
              >
                {up ? <ArrowUpRight className="w-3 h-3" /> : down ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                {formatPercent(change)}
              </span>
              <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">{def.hint}</p>
            </div>
          );
        })}
      </div>
      <p className="mt-1.5 text-[11px] text-muted-foreground">
        Indices BRVM · {state.updatedLabel || "dernière séance"}{state.isReference ? " (valeurs de référence)" : ""}
      </p>
    </section>
  );
}
