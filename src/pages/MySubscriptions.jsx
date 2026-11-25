import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { formatXOF, formatDate } from '@/lib/finance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/layout/PageHeader';
import StatusBadge from '@/components/brand/StatusBadge';
import { FileClock } from 'lucide-react';

export default function MySubscriptions() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Subscription.filter({}, { sort: "-created_date", limit: 50 })
      .then(({ items }) => setSubs(items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mes souscriptions"
        subtitle="Historique des opérations OPCVM (souscriptions & rachats)"
        entity="SGO"
      />

      <Card>
        <CardHeader><CardTitle className="text-base text-brand-blue">Historique des opérations</CardTitle></CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-10 text-center"><div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin mx-auto" /></div>
          ) : subs.length === 0 ? (
            <div className="py-12 text-center">
              <FileClock className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />
              <p className="text-sm text-muted-foreground">Aucune opération. Souscrivez depuis le catalogue OPCVM.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                    <th className="text-left font-medium px-4 py-2.5">Date</th>
                    <th className="text-left font-medium px-4 py-2.5">Opération</th>
                    <th className="text-left font-medium px-4 py-2.5 hidden sm:table-cell">Fonds</th>
                    <th className="text-right font-medium px-4 py-2.5">Montant</th>
                    <th className="text-right font-medium px-4 py-2.5 hidden md:table-cell">Parts</th>
                    <th className="text-right font-medium px-4 py-2.5 hidden md:table-cell">Règlement</th>
                    <th className="text-right font-medium px-4 py-2.5">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {subs.map((s) => (
                    <tr key={s.id} className="border-b border-border/60 hover:bg-muted/40">
                      <td className="px-3 sm:px-4 py-3 text-muted-foreground text-xs sm:text-sm whitespace-nowrap">{formatDate(s.created_date, true)}</td>
                      <td className="px-3 sm:px-4 py-3">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded ${s.operation === "SOUSCRIPTION" ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"}`}>
                          {s.operation === "SOUSCRIPTION" ? "Souscription" : "Rachat"}
                        </span>
                        <p className="sm:hidden text-xs font-medium mt-1 truncate max-w-[120px]">{s.fund_name}</p>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <p className="font-medium text-xs">{s.fund_name}</p>
                        <p className="text-[10px] font-mono text-muted-foreground">{s.fund_isin}</p>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">{formatXOF(s.amount)}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground hidden md:table-cell">{s.shares?.toFixed(4) || "—"}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground hidden md:table-cell">{formatDate(s.settlement_date)}</td>
                      <td className="px-4 py-3 text-right"><StatusBadge status={s.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}