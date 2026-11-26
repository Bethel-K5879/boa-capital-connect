import React, { useState, useEffect, useMemo } from 'react';
import { useRefreshKey } from '@/lib/refreshRegistry';
import { base44 } from '@/api/base44Client';
import { formatDate } from '@/lib/finance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/layout/PageHeader';
import PageLoader from '@/components/layout/PageLoader';
import EmptyState from '@/components/layout/EmptyState';
import EntityBadge from '@/components/brand/EntityBadge';
import { FileClock } from 'lucide-react';

const entityLabels = {
  ORDER: "Ordre",
  SUBSCRIPTION: "Souscription",
  ARBITRAGE: "Arbitrage",
  CASH_MOVEMENT: "Mouvement",
  KYC: "KYC",
  AUTH: "Auth",
  PIN: "PIN",
};

const PAGE_SIZE = 30;

export default function History() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [entityFilter, setEntityFilter] = useState("ALL");
  const [legalFilter, setLegalFilter] = useState("ALL");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const refreshKey = useRefreshKey();
  useEffect(() => {
    base44.entities.AuditLog.filter({}, { sort: "-created_date", limit: 200 })
      .then(({ items }) => setLogs(items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshKey]);

  useEffect(() => { setVisible(PAGE_SIZE); }, [entityFilter, legalFilter]);

  const filtered = useMemo(() => logs.filter((l) => {
    if (entityFilter !== "ALL" && l.entity_type !== entityFilter) return false;
    if (legalFilter !== "ALL" && l.legal_entity !== legalFilter) return false;
    return true;
  }), [logs, entityFilter, legalFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Piste d'audit"
        subtitle="Traçabilité immuable de toutes les opérations — conformité AMF-UMOA"
        entity="TRANSVERSE"
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={entityFilter} onValueChange={setEntityFilter}>
          <SelectTrigger className="sm:w-52"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous les types</SelectItem>
            <SelectItem value="ORDER">Ordres</SelectItem>
            <SelectItem value="SUBSCRIPTION">Souscriptions</SelectItem>
            <SelectItem value="ARBITRAGE">Arbitrages</SelectItem>
            <SelectItem value="CASH_MOVEMENT">Mouvements</SelectItem>
          </SelectContent>
        </Select>
        <Select value={legalFilter} onValueChange={setLegalFilter}>
          <SelectTrigger className="sm:w-52"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Toutes les entités</SelectItem>
            <SelectItem value="SGI">SGI</SelectItem>
            <SelectItem value="SGO">SGO</SelectItem>
            <SelectItem value="TRANSVERSE">Transverse</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-[0.9375rem] font-semibold text-foreground">Journal des événements ({filtered.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <PageLoader compact />
          ) : filtered.length === 0 ? (
            <EmptyState icon={FileClock} title="Aucun événement enregistré." hint="Modifiez les filtres pour élargir la recherche." />
          ) : (
            <>
              <div className="relative px-4 py-4">
                <div className="absolute left-7 top-4 bottom-4 w-px bg-border" />
                <div className="space-y-3">
                  {filtered.slice(0, visible).map((log) => (
                    <div key={log.id} className="relative flex gap-3 items-start">
                      <div className={`w-4 h-4 rounded-full border-2 border-card mt-1.5 shrink-0 z-10 ${
                        log.legal_entity === "SGI" ? "bg-brand-blue" : log.legal_entity === "SGO" ? "bg-accent" : "bg-muted-foreground"
                      }`} />
                      <div className="flex-1 min-w-0 pb-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium">{log.action}</span>
                          <span className="text-xs text-muted-foreground">·</span>
                          <span className="text-xs text-muted-foreground">{entityLabels[log.entity_type] || log.entity_type}</span>
                          {log.legal_entity && <EntityBadge entity={log.legal_entity} className="!px-1.5 !py-0 !text-xs md:!text-[10px]" />}
                        </div>
                        {log.details && <p className="text-xs text-muted-foreground mt-0.5">{log.details}</p>}
                        <p className="text-xs md:text-[10px] text-muted-foreground/70 mt-0.5 font-mono break-all">{log.entity_ref} · {formatDate(log.created_date, true)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {filtered.length > visible && (
                <div className="px-4 pb-4">
                  <Button variant="outline" className="w-full" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                    Afficher plus ({filtered.length - visible} restants)
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}