import React from 'react';
import { formatXOF } from '@/lib/finance';

const SEGMENT_COLORS = {
  SGI: "hsl(var(--hero-sgi))",
  SGO: "hsl(var(--hero-sgo))",
  CASH: "hsl(var(--hero-cash))",
};

/**
 * Héros du patrimoine : montant consolidé SGI + SGO + espèces,
 * et barre d'allocation unique de l'application.
 */
export default function PatrimoineHero({ total, sgiValue, sgoValue, cash }) {
  const segments = [
    { key: "SGI", label: "Titres BRVM", value: sgiValue || 0 },
    { key: "SGO", label: "OPCVM", value: sgoValue || 0 },
    { key: "CASH", label: "Espèces disponibles", value: cash || 0 },
  ].map((s) => ({ ...s, pct: total > 0 ? (s.value / total) * 100 : 0 }));

  const amount = formatXOF(total).replace(" FCFA", "");

  return (
    <section className="relative overflow-hidden rounded-2xl bg-brand-blue-deep px-6 py-8 shadow-hero ring-1 ring-white/10 sm:px-10 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-white/50">
            Patrimoine total consolidé
          </p>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="amount text-[clamp(2.5rem,5.6vw,4.75rem)] text-white">{amount}</p>
            <span className="font-heading text-lg font-medium text-white/50">FCFA</span>
          </div>
          <p className="mt-4 text-[13px] text-white/55">
            {segments[0].pct.toFixed(0)} % en titres BRVM · {segments[1].pct.toFixed(0)} % en OPCVM ·{" "}
            {segments[2].pct.toFixed(0)} % disponible
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
            {segments.map((s) => (
              <div
                key={s.key}
                style={{ width: `${s.pct}%`, background: SEGMENT_COLORS[s.key] }}
                className="h-full transition-all duration-500"
              />
            ))}
          </div>
          <ul className="mt-4 space-y-2">
            {segments.map((s) => (
              <li key={s.key} className="flex items-center justify-between gap-3 text-[13px]">
                <span className="flex items-center gap-2 text-white/60">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: SEGMENT_COLORS[s.key] }}
                  />
                  {s.label}
                </span>
                <span className="tnum font-medium text-white/85">{formatXOF(s.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}