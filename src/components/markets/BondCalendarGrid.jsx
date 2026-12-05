import React from 'react';
import { cn } from '@/lib/utils';
import { isoDate, ISSUE_STATUS } from '@/lib/bondCalendar';

const WEEKDAYS = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];

export default function BondCalendarGrid({ cells, issuesByDate, selected, onSelect, todayIso }) {
  return (
    <div>
      <div className="grid grid-cols-7 border-b border-border/70 bg-muted/40">
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            className="px-1 py-2 text-center text-[0.625rem] font-medium uppercase tracking-[0.06em] text-muted-foreground sm:text-[0.6875rem]"
          >
            {w}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} className="min-h-[56px] border-b border-r border-border/50 bg-muted/20 sm:min-h-[100px]" />;
          }
          const iso = isoDate(day);
          const list = issuesByDate[iso] || [];
          const isToday = iso === todayIso;
          const isSelected = iso === selected;

          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelect(iso)}
              aria-label={`${day.getDate()} — ${list.length} émission(s)`}
              className={cn(
                'relative min-h-[56px] border-b border-r border-border/50 p-1 text-left align-top transition-colors hover:bg-muted/40 sm:min-h-[100px] sm:p-1.5',
                isSelected && 'bg-brand-blue-soft ring-1 ring-inset ring-primary'
              )}
            >
              <span
                className={cn(
                  'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
                  isToday ? 'bg-primary text-primary-foreground' : 'text-foreground'
                )}
              >
                {day.getDate()}
              </span>

              <div className="mt-1 flex flex-wrap gap-0.5 sm:hidden">
                {list.slice(0, 3).map((issue) => (
                  <span
                    key={issue.id}
                    className={cn('h-1.5 w-1.5 rounded-full', ISSUE_STATUS[issue.status]?.dot || 'bg-muted-foreground')}
                  />
                ))}
              </div>

              <div className="mt-1 hidden flex-col gap-1 sm:flex">
                {list.slice(0, 2).map((issue) => (
                  <span
                    key={issue.id}
                    className={cn(
                      'truncate rounded px-1.5 py-0.5 text-[10px] font-medium',
                      ISSUE_STATUS[issue.status]?.chip || 'bg-muted text-muted-foreground'
                    )}
                  >
                    {issue.country}
                  </span>
                ))}
                {list.length > 2 && (
                  <span className="px-1 text-[10px] font-medium text-muted-foreground">+{list.length - 2}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}