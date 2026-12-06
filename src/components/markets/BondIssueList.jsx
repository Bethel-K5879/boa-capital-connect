import React from 'react';
import { ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatLongDate, formatMillions, formatShortDate, ISSUE_STATUS } from '@/lib/bondCalendar';

function Row({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-baseline justify-between gap-3 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium text-foreground">{value}</span>
    </div>
  );
}

export default function BondIssueList({ date, issues }) {
  return (
    <div className="space-y-3">
      <div>
        <p className="label-xs">Opérations du</p>
        <p className="font-heading text-sm font-semibold capitalize text-foreground">{formatLongDate(date)}</p>
      </div>

      {issues.length === 0 && (
        <p className="rounded-xl bg-muted px-3 py-6 text-center text-sm text-muted-foreground">
          Aucune émission publiée à cette date.
        </p>
      )}

      {issues.map((issue) => {
        const meta = ISSUE_STATUS[issue.status] || { label: issue.status, chip: 'bg-muted text-muted-foreground' };
        return (
          <div key={issue.id} className="rounded-xl border border-border/70 p-3">
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{issue.country}</p>
                {issue.nature && (
                  <p className="text-[11px] text-muted-foreground">Nature : {issue.nature}</p>
                )}
              </div>
              <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium', meta.chip)}>
                {meta.label}
              </span>
            </div>

            <div className="space-y-1">
              <Row
                label={issue.nature === 'ES' ? 'Montant de l’opération (BAT + OAT)' : 'Montant mis en adjudication'}
                value={formatMillions(issue.amount_millions)}
              />
              <Row label="Lignes publiées" value={issue.instruments_summary || 'Détails non publiés'} />
              <Row label="ISIN" value={issue.isin} />
              <Row label="Date de valeur" value={formatShortDate(issue.value_date)} />
            </div>

            {issue.source_url && (
              <a
                href={issue.source_url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
              >
                Fiche UMOA-Titres <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}