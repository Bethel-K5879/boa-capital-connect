import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatXOF } from '@/lib/finance';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

/** Évolution de la VL sur 12 mois (série illustrative). */
export default function FundVlChart({ fund }) {
  const chartData = useMemo(() => {
    if (!fund) return [];
    const data = [];
    let vl = fund.vl * 0.92;
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      vl = vl * (1 + (Math.random() * 0.02 - 0.008));
      data.push({ month: d.toLocaleDateString("fr-FR", { month: "short" }), vl: Math.round(vl) });
    }
    data[data.length - 1].vl = fund.vl;
    return data;
  }, [fund]);

  return (
    <Card className="lg:col-span-2">
      <CardHeader><CardTitle className="text-[0.9375rem] font-semibold text-foreground">Évolution de la VL (12 mois)</CardTitle></CardHeader>
      <CardContent>
        <div className="h-56 sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v) => (v / 1000).toFixed(0) + "K"} />
              <Tooltip formatter={(v) => formatXOF(v)} contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))" }} />
              <Line type="monotone" dataKey="vl" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}