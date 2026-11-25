import React from 'react';
import EntityBadge from '@/components/brand/EntityBadge';

/**
 * En-tête de page unifié : titre, sous-titre, logo d'entité et badge de périmètre.
 * Même rythme vertical et même comportement responsive sur tous les écrans.
 */
export default function PageHeader({ title, subtitle, entity, logo, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          {logo}
          <h1 className="text-xl sm:text-2xl font-bold text-brand-blue truncate">{title}</h1>
        </div>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {(entity || actions) && (
        <div className="flex items-center gap-2 shrink-0">
          {entity && <EntityBadge entity={entity} />}
          {actions}
        </div>
      )}
    </div>
  );
}