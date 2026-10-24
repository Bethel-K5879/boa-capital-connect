import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatXOF } from '@/lib/finance';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

export default function AllocationCard({ title, data, emptyText }) {
  return (
    <Card className="h-full">
      <CardHeader><CardTitle className="text-base text-brand-blue">{title}</CardTitle></CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2}>
                  {data.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip formatter={(v) => formatXOF(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-48 flex items-center justify-center text-sm text-muted-foreground">{emptyText}</div>
        )}
        <div className="space-y-1.5 mt-3">
          {data.map((d) => (
            <div key={d.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                <span className="text-muted-foreground">{d.name}</span>
              </div>
              <span className="font-medium">{formatXOF(d.value)}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}