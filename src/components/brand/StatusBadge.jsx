import React from 'react';
import { cn } from '@/lib/utils';

const statusConfig = {
  RECU: { label: "Reçu", className: "bg-slate-100 text-slate-700 border-slate-300" },
  VALIDE_PRE_TRADE: { label: "Validé pré-trade", className: "bg-blue-100 text-blue-800 border-blue-300" },
  TRANSMIS: { label: "Transmis", className: "bg-indigo-100 text-indigo-800 border-indigo-300" },
  PARTIELLEMENT_EXECUTE: { label: "Partiellement exécuté", className: "bg-amber-100 text-amber-800 border-amber-300" },
  EXECUTE: { label: "Exécuté", className: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  REJETE: { label: "Rejeté", className: "bg-red-100 text-red-800 border-red-300" },
  ANNULE: { label: "Annulé", className: "bg-gray-100 text-gray-600 border-gray-300" },
  EXPIRE: { label: "Expiré", className: "bg-gray-100 text-gray-500 border-gray-300" },
  NON_SOUMIS: { label: "Non soumis", className: "bg-slate-100 text-slate-600 border-slate-300" },
  EN_COURS: { label: "En cours", className: "bg-blue-100 text-blue-800 border-blue-300" },
  VALIDE: { label: "Validé", className: "bg-emerald-100 text-emerald-800 border-emerald-300" },
};

export default function StatusBadge({ status, className }) {
  const cfg = statusConfig[status] || { label: status, className: "bg-slate-100 text-slate-700 border-slate-300" };
  return (
    <span className={cn("inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-medium", cfg.className, className)}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-60" />
      {cfg.label}
    </span>
  );
}