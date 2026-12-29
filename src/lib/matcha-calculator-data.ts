export interface MatchaPresentationPreset {
  id: string;
  label: string;
  brandExample: string;
  grams: number;
  priceEUR: number;
  priceUSD: number;
  grade: "Ceremonial" | "Latte / Diario" | "Culinario";
  queryES: string;
  queryUS: string;
}

export interface MatchaPreparationMode {
  id: string;
  label: string;
  shortDesc: string;
  gramsPerCup: number;
  waterMl: number;
  waterTempC: string;
  defaultMilkCostEUR: number;
  defaultMilkCostUSD: number;
}

export const MATCHA_PRESETS: MatchaPresentationPreset[] = [
  {
    id: "ceremonial-30g",
    label: "Lata Ceremonial 30 g",
    brandExample: "Matcha & CO / Jade Leaf / Clearspring 30 g",
    grams: 30,
    priceEUR: 19.95,
    priceUSD: 24.95,
    grade: "Ceremonial",
    queryES: "Matcha & CO te matcha ceremonial ecologico 30g",
    queryUS: "Jade Leaf Matcha organic ceremonial grade 30g",
  },
  {
    id: "japones-40g",
    label: "Lata Japonesa 40 g",
    brandExample: "Ippodo Sayaka / Naoki Superior Blend 40 g",
    grams: 40,
    priceEUR: 29.9,
    priceUSD: 32.0,
    grade: "Ceremonial",
    queryES: "Naoki Matcha Superior Ceremonial Blend 40g",
    queryUS: "Ippodo Tea Sayaka matcha 40g",
  },
  {
    id: "diario-80g",
    label: "Lata Ahorro 80 g",
    brandExample: "Matcha & CO 80 g / Biotona Bio 80 g",
    grams: 80,
    priceEUR: 29.95,
    priceUSD: 34.95,
    grade: "Latte / Diario",
    queryES: "Matcha & CO te matcha ecologico 80g",
    queryUS: "DoMatcha organic ceremonial matcha 80g",
  },
  {
    id: "bolsa-100g",
    label: "Bolsa 100 g Calidad-Precio",
    brandExample: "NaturaleBio / Matchaflix / Jade Leaf 100 g",
    grams: 100,
    priceEUR: 18.9,
    priceUSD: 22.95,
    grade: "Latte / Diario",
    queryES: "NaturaleBio te matcha ceremonial ecologico 100g",
    queryUS: "Jade Leaf Matcha organic culinary grade 100g",
  },
  {
    id: "reposteria-250g",
    label: "Bolsa 250 g Repostería / Uso Intensivo",
    brandExample: "Sevenhills Wholefoods / FGO 250 g",
    grams: 250,
    priceEUR: 28.9,
    priceUSD: 34.5,
    grade: "Culinario",
    queryES: "Sevenhills Wholefoods te matcha ecologico 250g",
    queryUS: "FGO organic culinary matcha green tea powder",
  },
  {
    id: "premium-20g",
    label: "Lata Alta Gama 20 g",
    brandExample: "Ippodo Horai / Ummon Primera Cosecha 20 g",
    grams: 20,
    priceEUR: 34.0,
    priceUSD: 36.0,
    grade: "Ceremonial",
    queryES: "Ippodo Tea matcha ceremonial Japon",
    queryUS: "Ippodo Tea Ummon matcha 20g",
  },
];

export const PREPARATION_MODES: MatchaPreparationMode[] = [
  {
    id: "usucha-suave",
    label: "Usucha suave (1.5 g)",
    shortDesc: "1.5 chashaku · ideal para empezar o dos tomas al día",
    gramsPerCup: 1.5,
    waterMl: 70,
    waterTempC: "75 °C",
    defaultMilkCostEUR: 0,
    defaultMilkCostUSD: 0,
  },
  {
    id: "usucha-estandar",
    label: "Usucha tradicional (2.0 g)",
    shortDesc: "2 chashaku rasos · equilibrio exacto umami y crema",
    gramsPerCup: 2.0,
    waterMl: 70,
    waterTempC: "75–80 °C",
    defaultMilkCostEUR: 0,
    defaultMilkCostUSD: 0,
  },
  {
    id: "matcha-latte",
    label: "Matcha Latte intenso (3.0 g)",
    shortDesc: "Para destacar sobre 180 ml de leche de avena, almendra o vaca",
    gramsPerCup: 3.0,
    waterMl: 45,
    waterTempC: "78 °C",
    defaultMilkCostEUR: 0.45,
    defaultMilkCostUSD: 0.55,
  },
  {
    id: "koicha",
    label: "Koicha ceremonial espeso (4.0 g)",
    shortDesc: "Solo para grado ceremonial Ichibancha con 30–40 ml de agua",
    gramsPerCup: 4.0,
    waterMl: 35,
    waterTempC: "72–75 °C",
    defaultMilkCostEUR: 0,
    defaultMilkCostUSD: 0,
  },
  {
    id: "reposteria",
    label: "Repostería / Smoothie bowl (6.0 g)",
    shortDesc: "Porción de horneado para bizcochos, cookies o tartas",
    gramsPerCup: 6.0,
    waterMl: 0,
    waterTempC: "Ambiente",
    defaultMilkCostEUR: 0.3,
    defaultMilkCostUSD: 0.35,
  },
];
