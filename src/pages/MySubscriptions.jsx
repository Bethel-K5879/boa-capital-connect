import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { formatXOF, formatDate } from '@/lib/finance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/layout/PageHeader';
import PageLoader from '@/components/layout/PageLoader';
import EmptyState from '@/components/layout/EmptyState';
import StatusBadge from '@/components/brand/StatusBadge';
import { FileClock } from 'lucide-react';
import SubscriptionMobileList from '@/components/funds/SubscriptionMobileList';
import { useRefreshKey } from '@/lib/refreshRegistry';

export default function MySubscriptions() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshKey = useRefreshKey();
  useEffect(() => {
    base44.entities.Subscription.filter({}, { sort: "-created_date", limit: 50 })
      .then(({ items }) => setSubs(items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshKey]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mes souscriptions"
        subtitle="Historique des opérations OPCVM (souscriptions & rachats)"
        entity="SGO"
      />

      <Card>
        <CardHeader><CardTitle className="text-[0.9375rem] font-semibold text-foreground">Historique des opérations</CardTitle></CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <PageLoader compact />
          ) : subs.length === 0 ? (
            <EmptyState icon={FileClock} title="Aucune opération." hint="Souscrivez depuis le catalogue OPCVM." />
          ) : (
            <>
            <SubscriptionMobileList subs={subs} />
            <div className="hidden overflow-x-auto sm:block">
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
                        <span className={`rounded-full px-2 py-0.5 text-xs md:text-[10px] font-semibold ${s.operation === "SOUSCRIPTION" ? "bg-brand-teal-soft text-brand-teal" : "bg-orange-soft text-orange"}`}>
                          {s.operation === "SOUSCRIPTION" ? "Souscription" : "Rachat"}
                        </span>
                        <p className="sm:hidden text-xs font-medium mt-1 truncate max-w-[120px]">{s.fund_name}</p>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <p className="font-medium text-xs">{s.fund_name}</p>
                        <p className="text-xs md:text-[10px] font-mono text-muted-foreground">{s.fund_isin}</p>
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
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}