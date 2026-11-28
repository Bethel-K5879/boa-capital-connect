import { Landmark, CandlestickChart, PieChart, ShieldCheck } from "lucide-react";

// Teintes littérales (purge Tailwind) : chaque écran reprend une couleur de la charte
export const SLIDES = [
  {
    icon: Landmark,
    eyebrow: "Bienvenue",
    title: "Tout votre patrimoine, une seule application",
    text: "BOA Capital Connect réunit vos comptes Securities (SGI) et Asset Management (SGO) pour piloter vos placements sur les marchés de l'UMOA.",
    chips: ["SGI · Bourse", "SGO · OPCVM"],
    tone: { soft: "bg-brand-blue-soft", ink: "text-brand-blue", solid: "bg-brand-blue" },
  },
  {
    icon: CandlestickChart,
    eyebrow: "Marchés",
    title: "Négociez sur la BRVM en quelques gestes",
    text: "Suivez les cotations, analysez chaque valeur et passez vos ordres d'achat ou de vente directement depuis votre mobile.",
    chips: ["Cotations", "Ordres"],
    tone: { soft: "bg-brand-blue-soft", ink: "text-brand-blue", solid: "bg-brand-blue" },
  },
  {
    icon: PieChart,
    eyebrow: "Épargne",
    title: "Faites fructifier votre épargne",
    text: "Découvrez nos fonds communs de placement, comparez leurs performances et souscrivez ou rachetez des parts en toute simplicité.",
    chips: ["Valeur liquidative", "Performance"],
    tone: { soft: "bg-brand-teal-soft", ink: "text-brand-teal", solid: "bg-brand-teal" },
  },
  {
    icon: ShieldCheck,
    eyebrow: "Sécurité",
    title: "Vos opérations, protégées à chaque étape",
    text: "Code PIN transactionnel, vérification d'identité et traçabilité complète : chaque mouvement est sécurisé et confirmé.",
    chips: ["Code PIN", "Mobile Money"],
    tone: { soft: "bg-brand-green-soft", ink: "text-brand-green-text", solid: "bg-brand-green" },
  },
];