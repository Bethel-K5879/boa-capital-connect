import React from 'react';
import { cn } from '@/lib/utils';

/**
 * État vide unifié : icône, message principal, précision et action optionnelle.
 */
export default function EmptyState({ icon: Icon, title, hint, action, compact = false, className }) {
  return (
    <div className={cn("text-center px-4", compact ? "py-10" : "py-16", className)}>
      {Icon && <Icon className="w-10 h-10 mx-auto text-muted-foreground/40 mb-2" />}
      {title && <p className="text-sm text-muted-foreground">{title}</p>}
      {hint && <p className="text-xs text-muted-foreground/70 mt-1">{hint}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}