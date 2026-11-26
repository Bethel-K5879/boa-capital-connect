import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import StatusBadge from '@/components/brand/StatusBadge';

/** Carte d'état d'un dispositif de sécurité (KYC, 2FA, PIN). */
export default function SecurityCard({ icon: Icon, title, status, description, onAction, actionLabel, disabled = false }) {
  const ok = status === "VALIDE";
  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${ok ? "bg-brand-green-soft text-brand-green-text" : "bg-orange-soft text-accent"}`}>
            <Icon className="w-5 h-5" />
          </div>
          <StatusBadge status={status} />
        </div>
        <p className="font-medium text-sm">{title}</p>
        <p className="text-xs text-muted-foreground mt-0.5 mb-3">{description}</p>
        <Button variant="outline" size="sm" className="w-full" onClick={onAction} disabled={disabled}>{actionLabel}</Button>
      </CardContent>
    </Card>
  );
}