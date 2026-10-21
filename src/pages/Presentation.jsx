import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '@/components/brand/Logo';
import EntityBadge from '@/components/brand/EntityBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  TrendingUp, Wallet, Landmark, ArrowLeftRight, FileClock, ShieldCheck,
  PieChart, Smartphone, Lock, KeyRound, CheckCircle2, ArrowRight, FileText, Globe,
  Sparkles,
} from 'lucide-react';

const HIGHLIGHTS = [
  { icon: TrendingUp, value: "BRVM", label: "Marchés actions & obligations" },
  { icon: Landmark, value: "15 FCP", label: "Fonds gérés par le SGO" },
  { icon: ArrowLeftRight, value: "SGI ↔ SGO", label: "Passerelle d'arbitrage" },
  { icon: ShieldCheck, value: "100 %", label: "Flux digitalisés & sécurisés" },
];

const MODULES = [
  {
    variant: "securities",
    entity: "SGI",
    name: "BOA Capital Securities",
    tagline: "Négociation sur la BRVM",
    icon: TrendingUp,
    points: [
      "Cotations des valeurs de la BRVM",
      "Ordres au marché, à limite, à seuil et à plage",
      "Compte-titres et compte espèces unifiés",
      "Contrôle pré-trade des provisions et positions",
    ],
  },
  {
    variant: "asset_management",
    entity: "SGO",
    name: "BOA Capital Asset Management",
    tagline: "Gestion d'actifs & OPCVM",
    icon: Landmark,
    points: [
      "Catalogue de FCP : monétaire, obligataire, actions, diversifié",
      "Fiches fonds : VL, SRRI, performances et DICI",
      "Souscription et rachat 100 % en ligne",
      "Valorisation quotidienne, hebdomadaire ou mensuelle",
    ],
  },
];

const FEATURES = [
  { icon: TrendingUp, title: "Négociation BRVM", text: "Passez vos ordres sur les valeurs de la BRVM avec contrôle pré-trade et horodatage certifié." },
  { icon: PieChart, title: "Portefeuille consolidé", text: "Patrimoine total, allocation et positions SGI & SGO réunis sur un seul tableau de bord." },
  { icon: Landmark, title: "Souscription & rachat", text: "Investissez dans les FCP en quelques étapes, avec calcul des parts à la VL appliquée." },
  { icon: ArrowLeftRight, title: "Passerelle d'arbitrage", text: "Transférez de la valeur entre le compte-titres SGI et les fonds du SGO." },
  { icon: Wallet, title: "Comptes & espèces", text: "Rechargez ou retirez des fonds par virement, mobile money ou compte MyBOA." },
  { icon: Lock, title: "Sécurité transactionnelle", text: "PIN obligatoire, clés d'idempotence anti-rejeu et piste d'audit immuable." },
  { icon: FileText, title: "KYC digitalisé", text: "Parcours d'ouverture digitalisé et conformité LCB-FT / CENTIF intégrée." },
  { icon: Smartphone, title: "Application mobile", text: "Disponible sur iOS et Android depuis une base de code unique." },
];

const SECURITY = [
  { icon: Lock, text: "PIN transactionnel obligatoire" },
  { icon: KeyRound, text: "Clés d'idempotence anti-rejeu" },
  { icon: FileClock, text: "Piste d'audit immuable" },
  { icon: ShieldCheck, text: "Chiffrement TLS 1.3" },
  { icon: Globe, text: "Agrément AMF-UMOA" },
  { icon: CheckCircle2, text: "Séparation SGI / SGO" },
];

export default function Presentation() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="rounded-2xl border border-border bg-gradient-to-br from-brand-blue-soft via-card to-brand-green-soft/50 p-6 sm:p-10">
        <div className="max-w-3xl">
          <Logo variant="connect" size="lg" className="mb-6" />
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand-green bg-card border border-brand-green/20 rounded-full px-3 py-1">
            <Sparkles className="w-3.5 h-3.5" /> Plateforme unifiée SGI · SGO
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-brand-blue mt-4 leading-tight">
            BOA Capital Connect
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground mt-3 leading-relaxed">
            La plateforme unifiée de gestion de patrimoine et d'investissement sur les marchés de
            l'UEMOA : négociez sur la BRVM et pilotez vos placements financiers en toute simplicité.
          </p>
          <div className="flex flex-wrap gap-3 mt-7">
            <Link to="/dashboard">
              <Button className="bg-brand-blue hover:bg-brand-blue-deep">
                Accéder à mon espace <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
            <Link to="/funds">
              <Button variant="outline">Découvrir le catalogue SGO</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {HIGHLIGHTS.map((h) => (
          <Card key={h.label}>
            <CardContent className="p-5">
              <div className="w-10 h-10 rounded-xl bg-brand-blue-soft text-brand-blue flex items-center justify-center">
                <h.icon className="w-5 h-5" />
              </div>
              <p className="text-xl font-bold text-brand-blue mt-3">{h.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{h.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Deux métiers, une plateforme */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-brand-blue">Deux métiers, une seule plateforme</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Une expérience client unique, des périmètres strictement séparés pour chaque entité.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {MODULES.map((m) => (
            <Card key={m.entity} className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <Logo variant={m.variant} size="md" />
                  <EntityBadge entity={m.entity} />
                </div>
                <p className="font-semibold text-foreground flex items-center gap-2">
                  <m.icon className="w-4 h-4 text-brand-blue" /> {m.name}
                </p>
                <p className="text-sm text-brand-green font-medium mt-0.5">{m.tagline}</p>
                <ul className="mt-4 space-y-2">
                  {m.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-brand-green shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Fonctionnalités */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-brand-blue">Fonctionnalités clés</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Tout ce dont vous avez besoin pour investir et suivre votre patrimoine.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f) => (
            <Card key={f.title} className="hover:border-brand-blue/40 hover:shadow-md transition-all">
              <CardContent className="p-5">
                <div className="w-10 h-10 rounded-xl bg-brand-green-soft text-brand-green flex items-center justify-center">
                  <f.icon className="w-5 h-5" />
                </div>
                <p className="font-semibold text-sm mt-3">{f.title}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{f.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Sécurité & conformité */}
      <section className="rounded-2xl bg-brand-blue text-white p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5" />
          <h2 className="text-xl font-bold">Sécurité & conformité</h2>
        </div>
        <p className="text-sm text-white/70 mt-2 max-w-2xl">
          Chaque opération financière est protégée et traçable, dans le respect de la réglementation
          du marché financier de l'UMOA.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-6">
          {SECURITY.map((s) => (
            <div key={s.text} className="flex items-center gap-2.5 bg-white/10 border border-white/15 rounded-lg px-3 py-2.5">
              <s.icon className="w-4 h-4 shrink-0" />
              <span className="text-sm">{s.text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-brand-blue">Prêt à investir ?</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Retrouvez votre portefeuille consolidé SGI & SGO sur le tableau de bord.
          </p>
        </div>
        <Link to="/dashboard" className="shrink-0">
          <Button className="bg-brand-green hover:brightness-95 w-full sm:w-auto">
            Ouvrir mon tableau de bord <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </Link>
      </section>
    </div>
  );
}