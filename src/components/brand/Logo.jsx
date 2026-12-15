import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Logo BOA Capital — trois variantes correspondant aux entités du groupe :
 *   - "securities"       → BOA CAPITAL SECURITIES (SGI)
 *   - "asset_management" → BOA CAPITAL ASSET MANAGEMENT (SGO)
 *   - "connect"          → BOA CAPITAL (plateforme unifiée)
 *
 * Thème sombre (fond bleu nuit) : logo officiel en image.
 * Thème clair (fond blanc)      : l'image est remplacée par l'écriture du logo,
 *                                 en texte, lisible sur fond blanc.
 * Le basculement se fait en CSS (classe `dark`), sans clignotement.
 */
const LOGOS = {
  securities: "https://media.base44.com/images/public/6ac1a98f95f144bb463e60f0/4dba32c44_image.png",
  asset_management: "https://media.base44.com/images/public/6ac1a98f95f144bb463e60f0/1c416c34a_image.png",
  connect: "https://media.base44.com/images/public/6ac1a98f95f144bb463e60f0/ab7ccd3f6_image.png",
};

const LABELS = {
  securities: "BOA Capital Securities — BMCE GROUP",
  asset_management: "BOA Capital Asset Management — BMCE GROUP",
  connect: "BOA Capital — BMCE GROUP",
};

// Ligne de métier affichée sous « BOA CAPITAL » dans la version texte
const ENTITY_LINE = {
  securities: "SECURITIES",
  asset_management: "ASSET MANAGEMENT",
  connect: null,
};

function Wordmark({ variant, h }) {
  const line = ENTITY_LINE[variant];
  const main = Math.round(h * 0.5);
  const sub = Math.max(8, Math.round(h * 0.27));
  return (
    <span
      role="img"
      aria-label={LABELS[variant] || LABELS.connect}
      className="inline-flex select-none flex-col justify-center whitespace-nowrap leading-none"
      style={{ minHeight: h }}
    >
      <span className="font-display font-bold tracking-tight" style={{ fontSize: main }}>
        <span className="text-brand-blue">BOA</span>{" "}
        <span className="text-brand-green-text">CAPITAL</span>
      </span>
      {line && (
        <span
          className="mt-[3px] font-display font-semibold tracking-[0.14em] text-brand-blue"
          style={{ fontSize: sub }}
        >
          {line}
        </span>
      )}
      <span
        className="mt-[3px] font-display font-medium tracking-[0.18em] text-muted-foreground"
        style={{ fontSize: Math.max(7, sub - 2) }}
      >
        BMCE GROUP
      </span>
    </span>
  );
}

export default function Logo({ variant = "connect", size = "md", className }) {
  const heights = { sm: 26, md: 34, lg: 48 };
  const h = heights[size] || 34;
  const v = LOGOS[variant] ? variant : "connect";

  return (
    <span className={cn("inline-flex items-center", className)}>
      {/* Thème clair : écriture */}
      <span className="dark:hidden">
        <Wordmark variant={v} h={h} />
      </span>
      {/* Thème sombre : image officielle */}
      <img
        src={LOGOS[v]}
        alt={LABELS[v]}
        className="hidden object-contain select-none dark:block"
        style={{ height: h, width: 'auto' }}
        draggable={false}
      />
    </span>
  );
}
