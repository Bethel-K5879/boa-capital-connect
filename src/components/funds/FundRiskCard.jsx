import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import SrriBadge from '@/components/brand/SrriBadge';
import { FUND_TYPE_LABELS, VL_FREQUENCY_LABELS, SHARE_CLASS_LABELS } from '@/lib/fundCatalog';

/** Profil de risque, frais et paramètres de traitement d'un fonds. */
export default function FundRiskCard({ fund }) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-[0.9375rem] font-semibold text-foreground">Profil de risque</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-xs text-muted-foreground mb-2">Indicateur de synthèse de risque (SRRI)</p>
          <SrriBadge srri={fund.srri} />
        </div>
        <div className="space-y-2 pt-2 border-t border-border">
          <InfoRow label="Frais courants" value={`${fund.management_fee}%`} />
          {fund.share_class && (
            <>
              <InfoRow label="Frais d'entrée" value={`${fund.entry_fee}% TTC max.`} />
              <InfoRow label="Frais de sortie" value={`${fund.exit_fee}%`} />
              <InfoRow label="Commission de performance" value={fund.performance_fee == null ? "Non précisée" : `${fund.performance_fee}%`} />
              <InfoRow label="Horizon de placement" value={`${fund.horizon_years} ans`} />
              <InfoRow label="Type de parts" value={SHARE_CLASS_LABELS[fund.share_class]} />
            </>
          )}
          <InfoRow label="Cut-off souscription" value={fund.subscription_cutoff} />
          <InfoRow label="Délai de règlement" value={`${fund.settlement_delay_days} j ouvrés`} />
          <InfoRow label="Fréquence de valorisation" value={VL_FREQUENCY_LABELS[fund.vl_frequency] || "—"} />
          <InfoRow label="Type de fonds" value={FUND_TYPE_LABELS[fund.fund_type] || fund.fund_type} />
        </div>
        {fund.share_class && (
          <p className="text-[11px] text-muted-foreground/80 pt-2 border-t border-border">
            Frais courants issus des DICI publiés (données 2021/2022) — à vérifier dans le DICI officiel.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}