import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

const tones = {
  blue: "bg-brand-blue-soft text-brand-blue",
  green: "bg-brand-green-soft text-brand-green",
  orange: "bg-orange-soft text-accent",
  muted: "bg-muted text-muted-foreground",
};

/**
 * KPI de tableau de bord — compact sur téléphone (2 colonnes, icône masquée)
 * et confortable sur tablette/ordinateur.
 */
export default function DashboardKpi({ label, value, sub, icon: Icon, tone = "blue" }) {
  return (
    <Card>
      <CardContent className="p-3 sm:p-5">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider leading-tight">{label}</p>
            <p className="text-base sm:text-xl font-bold mt-1 leading-tight break-words">{value}</p>
            {sub && <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </div>
          <div className={`hidden sm:flex w-10 h-10 rounded-xl items-center justify-center shrink-0 ${tones[tone]}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}