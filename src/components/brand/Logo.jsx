import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Logo BOA Capital — logos officiels (PNG fournis).
 * Trois variantes correspondant aux entités du groupe :
 *   - "securities"       → BOA CAPITAL SECURITIES (SGI / M1)
 *   - "asset_management" → BOA CAPITAL ASSET MANAGEMENT (SGO / M2)
 *   - "connect"          → BOA CAPITAL BMCE GROUP (plateforme unifiée)
 *
 * size: "sm" | "md" | "lg"
 * Les logos officiels sont conçus pour fond clair (texte bleu foncé sur blanc).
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

export default function Logo({ variant = "connect", size = "md", className }) {
  const heights = { sm: 26, md: 34, lg: 48 };
  const h = heights[size] || 34;
  // Securities et Asset Management : même cadre (largeur x hauteur) pour un rendu identique,
  // l'image est contenue dans le cadre sans déformation.
  const uniform = variant === "securities" || variant === "asset_management";
  const style = uniform ? { height: h, width: Math.round(h * 4.2) } : { height: h, width: 'auto' };

  return (
    <img
      src={LOGOS[variant] || LOGOS.connect}
      alt={LABELS[variant] || LABELS.connect}
      className={cn("object-contain select-none", className)}
      style={style}
      draggable={false}
    />
  );
}
