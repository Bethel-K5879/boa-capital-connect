import React from "react";
import Logo from "@/components/brand/Logo";
import {
  TrendingUp, Landmark, ArrowLeftRight, PieChart, Lock, FileClock, ShieldCheck, CheckCircle2,
} from "lucide-react";

const MODULES = [
  {
    variant: "securities",
    name: "SGI · BOA Capital Securities",
    points: ["Cotations et ordres sur la BRVM", "Contrôle pré-trade des provisions", "Compte-titres et espèces unifiés"],
  },
  {
    variant: "asset_management",
    name: "SGO · BOA Capital Asset Management",
    points: ["FCP actions, diversifiés et obligataires", "Frais de sortie 0 %, entrée 1 % TTC max.", "Souscription et rachat 100 % en ligne"],
  },
];

const FEATURES = [
  { icon: PieChart, text: "Portefeuille consolidé SGI & SGO" },
  { icon: ArrowLeftRight, text: "Passerelle d'arbitrage" },
  { icon: Lock, text: "PIN transactionnel obligatoire" },
  { icon: FileClock, text: "Piste d'audit immuable" },
  { icon: ShieldCheck, text: "KYC digitalisé & conformité LCB-FT" },
];

export default function AuthPresentation() {
  return (
    <div className="h-full flex flex-col justify-center gap-8 p-12 xl:p-16 text-white">
      <div className="inline-flex self-start bg-logo-surface rounded-xl px-4 py-3">
        <Logo variant="connect" size="lg" />
      </div>

      <div>
        <h2 className="text-3xl xl:text-4xl font-bold leading-tight">BOA Capital Connect</h2>
        <p className="text-white/75 mt-3 max-w-lg leading-relaxed">
          La plateforme unifiée de gestion de patrimoine et d'investissement sur les marchés de
          l'UMOA : négociez sur la BRVM et pilotez vos placements en toute simplicité.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 max-w-2xl">
        {MODULES.map((m) => (
          <div key={m.name} className="rounded-xl bg-white/10 border border-white/15 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              {m.variant === "securities" ? <TrendingUp className="w-4 h-4" /> : <Landmark className="w-4 h-4" />}
              {m.name}
            </p>
            <ul className="mt-3 space-y-1.5">
              {m.points.map((p) => (
                <li key={p} className="flex items-start gap-2 text-xs text-white/80">
                  <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-brand-green-soft" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl">
        {FEATURES.map((f) => (
          <li key={f.text} className="flex items-center gap-2.5 text-sm text-white/90">
            <f.icon className="w-4 h-4 shrink-0" />
            {f.text}
          </li>
        ))}
      </ul>
    </div>
  );
}