import React from 'react';
import { usePortfolio } from '@/hooks/usePortfolio';
import { formatXOF } from '@/lib/finance';
import { Card, CardContent } from '@/components/ui/card';
import EntityBadge from '@/components/brand/EntityBadge';
import MobileMoneySection from '@/components/wallet/MobileMoneySection';
import { Wallet, Landmark } from 'lucide-react';

export default function Deposits() {
  const { portfolio, loading, refresh } = usePortfolio();

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-4 border-brand-blue-soft border-t-brand-blue rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-brand-blue">Dépôts & Retraits</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Encaissez vos fonds via Mobile Money et retirez vos espèces disponibles.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <EntityBadge entity="SGI" />
              <Wallet className="w-4 h-4 text-brand-blue" />
            </div>
            <p className="text-base sm:text-xl font-bold break-words">{formatXOF(portfolio?.sgi_cash_balance || 0)}</p>
            <p className="text-[11px] text-muted-foreground">Compte espèces</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <EntityBadge entity="SGO" />
              <Landmark className="w-4 h-4 text-brand-green" />
            </div>
            <p className="text-base sm:text-xl font-bold break-words">{formatXOF(portfolio?.sgo_cash_balance || 0)}</p>
            <p className="text-[11px] text-muted-foreground">Compte espèces</p>
          </CardContent>
        </Card>
      </div>

      <MobileMoneySection portfolio={portfolio} onDone={refresh} />
    </div>
  );
}