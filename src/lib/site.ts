export const SITE_DOMAIN = "MiMatcha.top";
export const SITE_NAME = "MiMatcha";
export const SITE_URL = "https://mimatcha.top";
export const SITE_TAGLINE =
  "Guía de Té Matcha Japonés, Variedades, Preparación y Calculadora de Costo por Taza";
export const LAUNCH_DATE_ISO = "2026-12-29";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialSite: "https://charlielingan.com",
} as const;

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  description: string;
  heroBadge: string;
  accentColor: string;
  keywords: string[];
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "matcha-ceremonial-origenes",
    name: "Matcha Ceremonial y Orígenes de Japón",
    shortName: "Matcha Ceremonial",
    description:
      "Análisis profundos de té matcha ceremonial primera cosecha (Ichibancha) de Uji, Kagoshima, Nishio y Yame. Comparamos Ippodo, Marukyu Koyamaen, Matcha & CO, NaturaleBio, Naoki, Jade Leaf, Encha y Clearspring.",
    heroBadge: "Uji · Kagoshima · Ichibancha",
    accentColor: "#1f7a3f",
    keywords: ["matcha ceremonial", "uji", "kagoshima", "ichibancha", "ippodo", "matcha and co"],
  },
  {
    id: "matcha-latte-culinario",
    name: "Matcha Latte, Culinario y Blends Funcionales",
    shortName: "Latte & Culinario",
    description:
      "Comparativas reales de té matcha grado latte, culinario para repostería, blends con colágeno y sabores naturales en Amazon España y USA/Latam con cálculo real de costo por taza.",
    heroBadge: "Grado Latte · Repostería · Colágeno",
    accentColor: "#7a4a00",
    keywords: ["matcha latte", "matcha culinario", "matcha colageno", "jade leaf", "naturalebio"],
  },
  {
    id: "batidores-chasen-bambu",
    name: "Batidores de Bambú Chasen y Cucharas Chashaku",
    shortName: "Chasen & Cucharas",
    description:
      "Guía de compra y cuidados de batidores de bambú chasen de 80, 100 y 120 puntas, chasen de resina reutilizable, soportes kusenaoshi y cucharas medidoras chashaku o de acero de 1 gramo.",
    heroBadge: "80 & 100 Puntas · Bambú · Chashaku",
    accentColor: "#c8101a",
    keywords: ["batidor bambu", "chasen", "chashaku", "kusenaoshi", "cuchara medidora matcha"],
  },
  {
    id: "tazones-chawan-kits-matcha",
    name: "Tazones Chawan, Kits Completos y Tamices",
    shortName: "Chawan & Kits",
    description:
      "Kits completos de ceremonia del té matcha (4 a 8 piezas), tazones chawan de cerámica con pico vertedor (katakuchi), cuencos de vidrio borosilicato y tamices furui anti-grumos en Amazon.",
    heroBadge: "Chawan · Katakuchi · Kits 5–7 Piezas",
    accentColor: "#0a2a9c",
    keywords: ["kit te matcha", "chawan", "tazon matcha", "tamiz furui", "artcome", "buucup"],
  },
  {
    id: "espumadores-electricos-matcha",
    name: "Espumadores Eléctricos y Jarras Barista",
    shortName: "Espumadores",
    description:
      "Pruebas de espumadores eléctricos de mano (Subminimal NanoFoamer, Zulay Milk Boss, PowerLix) y jarras automáticas frío/caliente (Nespresso Aeroccino, Severin Spuma, Cecotec) para matcha latte sin grumos.",
    heroBadge: "Microespuma · USB-C · Frío/Caliente",
    accentColor: "#c8101a",
    keywords: ["espumador electrico matcha", "nanofoamer", "zulay milk boss", "aeroccino"],
  },
  {
    id: "temperatura-conservacion-matcha",
    name: "Agua, Temperatura 80 °C, Básculas y Conservación",
    shortName: "Agua & Conservación",
    description:
      "Hervidores cuello de cisne con control de temperatura (70–80 °C), básculas de precisión 0.1 g, botes herméticos al vacío anti-oxidación y termos con interior cerámico para llevar matcha.",
    heroBadge: "75–80 °C · 0.1 g · Anti-Oxidación",
    accentColor: "#0a2a9c",
    keywords: ["hervidor temperatura matcha", "bascula 0.1g", "conservacion matcha", "fellow stagg"],
  },
  {
    id: "recetas-bebidas-reposteria-matcha",
    name: "Recetas Virales, Bebidas Frías y Repostería Matcha",
    shortName: "Recetas & Bebidas",
    description:
      "Recetas en tendencia de Google Trends paso a paso: Iced Matcha Latte en capas, Strawberry Matcha, Dirty Matcha, Coconut Cloud, tarta vasca, tiramisú, galletas Levain y postres japoneses con medidas exactas.",
    heroBadge: "Google Trends · Iced Latte · Baking",
    accentColor: "#1f7a3f",
    keywords: ["recetas matcha", "iced matcha latte", "strawberry matcha", "reposteria matcha"],
  },
  {
    id: "beneficios-salud-cafeina-matcha",
    name: "Salud, L-Teanina, Cafeína y Consumo Diario",
    shortName: "Salud & Consumo",
    description:
      "Evidencia clara sobre cafeína y L-teanina en el té matcha vs café, catequinas EGCG, absorción de hierro, ayuno intermitente, horarios para dormir bien y consumo seguro diario.",
    heroBadge: "L-Teanina · EGCG · Cafeína Real",
    accentColor: "#7a4a00",
    keywords: ["beneficios matcha", "l-teanina", "cafeina matcha", "matcha vs cafe"],
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
