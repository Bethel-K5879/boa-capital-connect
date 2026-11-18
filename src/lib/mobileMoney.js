/**
 * Prestataires Mobile Money disponibles pour les dépôts et retraits.
 * Les couleurs reprennent les identités officielles des opérateurs (UMOA / Côte d'Ivoire).
 */
export const mobileMoneyProviders = [
  {
    value: "ORANGE_MONEY",
    label: "Orange Money",
    short: "OM",
    color: "#FF7900",
    prefixes: ["07", "05"],
    ussd: "#144#",
  },
  {
    value: "MTN_MOMO",
    label: "MTN MoMo",
    short: "MoMo",
    color: "#FFCC00",
    prefixes: ["05", "04"],
    ussd: "*133#",
  },
  {
    value: "MOOV_MONEY",
    label: "Moov Money",
    short: "Moov",
    color: "#0066B3",
    prefixes: ["01"],
    ussd: "*155#",
  },
  {
    value: "WAVE",
    label: "Wave",
    short: "Wave",
    color: "#1DC8FF",
    prefixes: ["07", "05", "01"],
    ussd: null,
  },
];

export const mobileMoneyLabels = mobileMoneyProviders.reduce((acc, p) => {
  acc[p.value] = p.label;
  return acc;
}, {});

export function getMobileMoneyProvider(value) {
  return mobileMoneyProviders.find((p) => p.value === value) || mobileMoneyProviders[0];
}