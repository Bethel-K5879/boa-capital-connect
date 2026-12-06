import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageLoader from '@/components/layout/PageLoader';
import EmptyState from '@/components/layout/EmptyState';
import { base44 } from '@/api/base44Client';
import { cn } from '@/lib/utils';
import { isoDate, monthMatrix, ISSUE_STATUS } from '@/lib/bondCalendar';
import BondCalendarGrid from '@/components/markets/BondCalendarGrid';
import BondIssueList from '@/components/markets/BondIssueList';

/** Une seule tentative de chargement automatique par session. */
let autoSyncTried = false;

export default function BondCalendar() {
  const today = new Date();
  const todayIso = isoDate(today);
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(todayIso);
  const [country, setCountry] = useState('all');
  const [instrument, setInstrument] = useState('OBLIGATION');

  const load = useCallback(async (monthDate) => {
    const from = isoDate(new Date(monthDate.getFullYear(), monthDate.getMonth(), 1));
    const to = isoDate(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0));
    const page = await base44.entities.BondIssue.filter(
      { operation_date: { $gte: from, $lte: to } },
      { sort: 'operation_date', limit: 300 }
    );
    return page.items || [];
  }, []);

  const sync = useCallback(async (force) => {
    setSyncing(true);
    try {
      await base44.functions.invoke('syncBondIssues', { force });
      return true;
    } catch {
      setError('Le calendrier UMOA-Titres n’a pas pu être actualisé.');
      return false;
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      try {
        let items = await load(cursor);
        if (active && items.length === 0 && !autoSyncTried) {
          autoSyncTried = true;
          const total = await base44.entities.BondIssue.count({});
          if (!total) {
            await sync(false);
            items = await load(cursor);
          }
        }
        if (active) {
          setIssues(items);
          setError(null);
        }
      } catch {
        if (active) setError('Calendrier indisponible pour le moment.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [cursor, load, sync]);

  const cells = useMemo(() => monthMatrix(cursor.getFullYear(), cursor.getMonth()), [cursor]);

  const typed = useMemo(
    () => issues.filter((i) => (i.instrument_type || 'OBLIGATION') === instrument),
    [issues, instrument]
  );

  const countries = useMemo(
    () => [...new Set(typed.map((i) => i.country).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')),
    [typed]
  );

  const visible = useMemo(
    () => (country === 'all' ? typed : typed.filter((i) => i.country === country)),
    [typed, country]
  );

  const issuesByDate = useMemo(() => {
    const map = {};
    for (const issue of visible) {
      if (!map[issue.operation_date]) map[issue.operation_date] = [];
      map[issue.operation_date].push(issue);
    }
    return map;
  }, [visible]);

  const monthPrefix = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`;

  useEffect(() => {
    if (typed.some((i) => i.operation_date === selected)) return;
    setSelected(typed.length ? typed[0].operation_date : `${monthPrefix}-01`);
  }, [typed, monthPrefix, selected]);

  const dayIssues = issuesByDate[selected] || [];
  const monthLabel = cursor.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

  const goMonth = (offset) => {
    setCountry('all');
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + offset, 1));
  };

  const refresh = async () => {
    const ok = await sync(true);
    if (ok) {
      setLoading(true);
      try {
        setIssues(await load(cursor));
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-[0.9375rem] font-semibold text-foreground">
              Calendrier des émissions {instrument === 'BON' ? 'de bons du Trésor' : 'd’obligations'}
            </CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">Marché primaire · source umoatitres.org</p>
            <div
              className="mt-2 inline-flex rounded-[10px] border border-border bg-background p-1"
              role="tablist"
              aria-label="Type d’émission"
            >
              {[{ value: 'OBLIGATION', label: 'Obligations' }, { value: 'BON', label: 'Bons du Trésor' }].map((t) => (
                <button
                  key={t.value}
                  type="button"
                  role="tab"
                  aria-selected={instrument === t.value}
                  onClick={() => { setInstrument(t.value); setCountry('all'); }}
                  className={cn(
                    'rounded-[8px] px-3 py-1 text-[11px] font-medium transition-colors',
                    instrument === t.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              aria-label="Mois précédent"
              onClick={() => goMonth(-1)}
            >
              <ChevronLeft />
            </Button>
            <span className="min-w-[132px] text-center text-sm font-semibold capitalize text-foreground">{monthLabel}</span>
            <Button
              variant="outline"
              size="icon"
              aria-label="Mois suivant"
              onClick={() => goMonth(1)}
            >
              <ChevronRight />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {countries.length > 1 && (
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-border/70 px-3 py-2">
              <button
                type="button"
                onClick={() => setCountry('all')}
                className={cn(
                  'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors',
                  country === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
                )}
              >
                Tous les pays
              </button>
              {countries.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCountry(c)}
                  className={cn(
                    'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors',
                    country === c ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {syncing && (
            <p className="border-b border-border/70 bg-brand-blue-soft px-3 py-2 text-[11px] font-medium text-brand-blue">
              Actualisation depuis UMOA-Titres en cours… cela peut prendre une minute.
            </p>
          )}

          {loading ? (
            <PageLoader compact />
          ) : error ? (
            <EmptyState
              title="Calendrier indisponible"
              hint={error}
              action={<Button variant="outline" size="sm" onClick={refresh}>Réessayer</Button>}
            />
          ) : (
            <BondCalendarGrid
              cells={cells}
              issuesByDate={issuesByDate}
              selected={selected}
              onSelect={setSelected}
              todayIso={todayIso}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-3 py-2.5">
            <div className="flex flex-wrap items-center gap-3">
              {Object.entries(ISSUE_STATUS).map(([key, meta]) => (
                <span key={key} className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
                  {meta.label}
                </span>
              ))}
            </div>
            <Button size="sm" variant="outline" onClick={refresh} disabled={syncing || loading}>
              <RefreshCw className={cn(syncing && 'animate-spin')} />
              {syncing ? 'Actualisation…' : 'Actualiser'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <BondIssueList date={selected} issues={dayIssues} />
        </CardContent>
      </Card>
    </div>
  );
}