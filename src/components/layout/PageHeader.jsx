import React from 'react';
import EntityBadge from '@/components/brand/EntityBadge';

/**
 * En-tête de page unifié : titre éditorial, sous-titre, logo d'entité et pastille de périmètre.
 * Même rythme vertical et même comportement responsive sur tous les écrans.
 */
export default function PageHeader({ title, subtitle, entity, logo, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        {logo && <div className="shrink-0 rounded-lg bg-logo-surface px-2 py-1.5">{logo}</div>}
        <div className="min-w-0">
          <h1 className="truncate text-[clamp(1.5rem,2.4vw,2.25rem)] font-display font-medium leading-tight text-foreground">
            {title}
          </h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {(entity || actions) && (
        <div className="flex shrink-0 items-center gap-2">
          {entity && <EntityBadge entity={entity} />}
          {actions}
        </div>
      )}
    </div>
  );
}