import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Logo BOA Capital — placeholder textuel/SVG.
 * Les logos officiels (PNG fournis) ne sont pas encore intégrés en assets.
 * Ce composant affiche une représentation conforme à la charte observable :
 * symbole carré (anthracite, "T" blanc, quadrants verts) + nom entité bleu + ligne BMCE GROUP.
 *
 * [À CONFIRMER] : remplacer par les assets SVG officiels dès qu'ils sont fournis.
 *
 * variant: "securities" | "asset_management" | "connect"
 * size: "sm" | "md" | "lg"
 * theme: "light" (fond clair requis — les logos officiels sont illisibles sur fond sombre)
 */
export default function Logo({ variant = "connect", size = "md", className }) {
  const sizes = {
    sm: { box: 28, title: "text-xs", sub: "text-[8px]", name: "BOA Capital" },
    md: { box: 36, title: "text-sm", sub: "text-[9px]", name: "BOA Capital" },
    lg: { box: 52, title: "text-xl", sub: "text-[10px]", name: "BOA Capital" },
  };
  const s = sizes[size];

  const entityName = {
    securities: "Securities",
    asset_management: "Asset Management",
    connect: "Connect",
  }[variant];

  return (
    <div className={cn("flex items-center gap-2.5", className)} role="img"
      aria-label={`BOA Capital ${entityName} — BMCE GROUP`}>
      {/* Symbole carré — anthracite, "T" blanc, quadrants verts */}
      <div
        className="relative shrink-0 rounded-[4px] flex items-center justify-center"
        style={{
          width: s.box,
          height: s.box,
          background: '#2A2523',
        }}
      >
        {/* Quadrants verts */}
        <span className="absolute top-0 left-0 w-1/2 h-1/2 border-t-[2px] border-l-[2px] rounded-tl-[4px]" style={{ borderColor: '#448E51' }} />
        <span className="absolute top-0 right-0 w-1/2 h-1/2 border-t-[2px] border-r-[2px] rounded-tr-[4px]" style={{ borderColor: '#448E51' }} />
        <span className="absolute bottom-0 left-0 w-1/2 h-1/2 border-b-[2px] border-l-[2px] rounded-bl-[4px]" style={{ borderColor: '#448E51' }} />
        <span className="absolute bottom-0 right-0 w-1/2 h-1/2 border-b-[2px] border-r-[2px] rounded-br-[4px]" style={{ borderColor: '#448E51' }} />
        <span className="relative font-bold text-white" style={{ fontSize: s.box * 0.5 }}>T</span>
      </div>
      {/* Nom + BMCE GROUP */}
      <div className="flex flex-col leading-none">
        <span className={cn("font-bold text-brand-blue", s.title)} style={{ letterSpacing: '-0.01em' }}>
          {s.name} <span className="font-normal">{entityName}</span>
        </span>
        <span className={cn("text-muted-foreground flex items-center gap-1", s.sub)}>
          <span className="inline-block w-2 h-2 rounded-full border border-muted-foreground/40 relative">
            <span className="absolute inset-[1px] rounded-full" style={{ background: 'linear-gradient(135deg, #448E51 50%, transparent 50%)' }} />
          </span>
          BMCE GROUP
        </span>
      </div>
    </div>
  );
}