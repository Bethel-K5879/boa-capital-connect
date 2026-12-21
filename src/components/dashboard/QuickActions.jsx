import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { TrendingUp, Landmark, ArrowLeftRight, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';

const ACTIONS = [
  { to: "/markets", label: "Acheter", icon: TrendingUp, primary: true },
  { to: "/funds", label: "Souscrire", icon: Landmark },
  { to: "/account?tab=arbitrage", label: "Arbitrer", icon: ArrowLeftRight },
  { to: "/account?tab=depots", label: "Déposer", icon: ArrowDownToLine },
  { to: "/account?tab=depots", label: "Retirer", icon: ArrowUpFromLine },
];

/** Actions principales du compte, une seule action pleine (le vert officiel). */
export default function QuickActions() {
  return (
    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {ACTIONS.map((a) => {
        const Icon = a.icon;
        return (
          <Button
            key={`${a.to}-${a.label}`}
            asChild
            variant={a.primary ? "success" : "outline"}
            className="shrink-0"
          >
            <Link to={a.to}>
              <Icon className="h-4 w-4" />
              {a.label}
            </Link>
          </Button>
        );
      })}
    </div>
  );
}