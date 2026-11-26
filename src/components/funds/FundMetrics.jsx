import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { formatXOF, formatPercent, formatDate } from '@/lib/finance';

/** KPI clés d'un fonds : VL, performances, actifs sous gestion. */
export default function FundMetrics({ fund }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <MetricCard label="Valeur liquidative" value={formatXOF(fund.vl)} sub={`Au ${formatDate(fund.vl_date)}`} />
      <MetricCard label="Performance YTD" value={formatPercent(fund.performance_ytd)} valueClass={fund.performance_ytd >= 0 ? "text-brand-green-text" : "text-destructive"} />
      <MetricCard label="Performance 1 an" value={formatPercent(fund.performance_1y)} valueClass={fund.performance_1y >= 0 ? "text-brand-green-text" : "text-destructive"} />
      <MetricCard label="Actifs sous gestion" value={formatXOF(fund.aum)} />
    </div>
  );
}

function MetricCard({ label, value, sub, valueClass }) {
  return (
    <Card>
      <CardContent className="p-3 sm:p-4">
        <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider leading-tight">{label}</p>
        <p className={`text-base sm:text-lg font-bold mt-1 break-words ${valueClass || "text-foreground"}`}>{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}