#!/usr/bin/env node
/**
 * Builds data/seo-plan.json for MiMatcha.top (340 unique, zero-cannibalization Spanish SEO articles)
 * - 160 transactional: 16 top-ranking, 75 single-product, 33 product-type, 14 brand, 22 vs-comparison
 * - 180 informational: Google Trends recipes, preparation science, Japanese varieties, storage & health
 * - Exactly 20 requiresImage=true transactional articles (all in Day-1 indexed Wave)
 * - Exact 20% Day-1 indexed (68 articles across all 8 clusters) + 80% Vault (272 articles)
 * - Smooth Round-Robin daily drip over 120 days (68/month = 20%/month, 2-3/day, 0 links to future vault)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_PATH = path.join(ROOT, "data", "seo-plan.json");
const LAUNCH_DATE = "2026-12-29";

function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// 20 FEATURED DAY-1 TRANSACTIONAL SLUGS WITH UNIQUE PHOTO BRIEFS (<100KB WEBP)
// ---------------------------------------------------------------------------
const IMAGE_BRIEFS = {
  "mejores-te-matcha-ceremonial-calidad-precio":
    "Editorial tea tasting flight comparing three vibrant emerald ceremonial Japanese matcha bowls freshly whisked with velvety microfoam alongside sealed metallic tea tins and a bamboo scoop",
  "mejores-te-matcha-latte-culinario":
    "Tall clear double-wall glass of layered iced matcha latte with creamy oat milk gradient beside a small ceramic pitcher of dark emerald matcha concentrate and stainless measuring spoon",
  "mejores-kits-preparacion-te-matcha":
    "Complete artisanal Japanese matcha preparation set arranged cleanly on pale wood featuring a speckled ceramic chawan bowl, bamboo chasen whisk on ceramic holder, chashaku scoop and fine sifter",
  "mejores-batidores-bambu-chasen-matcha":
    "Close-up artisan showcase of natural golden and dark purple bamboo chasen matcha whisks with delicate hand-carved 80 and 100 curled tines resting beside a small ceramic whisk stand",
  "mejores-tazones-chawan-ceramica-matcha":
    "Three handcrafted stoneware Japanese chawan bowls with matte charcoal, speckled ivory, and deep cobalt ceramic glazes including a spouted katakuchi bowl holding luminous green matcha foam",
  "mejores-espumadores-electricos-matcha":
    "Modern home coffee and matcha bar featuring a sleek cordless rechargeable handheld microfoam frother wand beside a countertop stainless milk frother pitcher and a freshly poured matcha latte",
  "mejores-hervidores-control-temperatura-matcha":
    "Matte black precision electric gooseneck kettle gently pouring a steady thin stream of steaming 75 C water into a wide ceramic chawan bowl filled with sifted green matcha powder",
  "mejores-basculas-precision-latas-hermeticas-matcha":
    "Minimalist digital barista precision scale holding a small glazed tea bowl with an exact 2-gram mound of bright jade matcha next to a matte black airtight vacuum storage canister",
  "matcha-and-co-te-matcha-ceremonial-ecologico":
    "Minimalist matte ceramic chawan filled with luminous Uji ceremonial green tea microfoam resting beside an unbranded matte green cylindrical tin and a fine mound of velvety matcha powder",
  "naturalebio-te-matcha-ceremonial-ecologico":
    "Bright organic matcha powder mound on a ceramic dish next to a freshly whisked jade tea cup and bamboo chashaku scoop on a sunlit Mediterranean kitchen stone counter",
  "ippodo-tea-sayaka-matcha-ceremonial":
    "Traditional Kyoto tea ceremony composition with rich emerald usucha tea in dark raku-style pottery bowl, finely sifted jade powder and delicate curved bamboo whisk in soft morning light",
  "naoki-matcha-superior-ceremonial-blend":
    "Daily ceremonial matcha ritual setup showing an open fine-mesh stainless sifter dusting emerald Uji matcha into a warm cream ceramic bowl next to a clear water carafe",
  "jade-leaf-matcha-ceremonial-organico":
    "Freshly whisked bright green organic Japanese ceremonial matcha in a modern glass spouted bowl with golden bamboo whisk and delicate foam ring on pale oak surface",
  "encha-matcha-organico-grado-latte":
    "Steaming ceramic mug of smooth velvety oat matcha latte with light microfoam art alongside a bamboo scoop of rich farm-direct green matcha powder on travertine stone",
  "artcome-kit-te-matcha-japones-7-piezas":
    "Complete seven-piece traditional Japanese matcha ceremony kit laid out neatly on a woven tea cloth with stoneware bowl, 100-prong bamboo whisk, whisk stand, scoop, spoon and sifter",
  "buucup-kit-matcha-chawan-con-pico":
    "Speckled sage ceramic katakuchi matcha bowl with pouring spout mid-pour into an iced glass of oat milk, with matching ceramic whisk holder and bamboo chasen resting nearby",
  "subminimal-nanofoamer-lithium-espumador-matcha":
    "Sleek anodized dark handheld rechargeable milk frother wand creating silky barista microfoam in a stainless steel pitcher next to a freshly prepared green matcha latte",
  "nespresso-aeroccino-4-espumador-matcha-latte":
    "Compact brushed stainless steel countertop automatic milk frother pitcher pouring silky cold foam over a vibrant emerald iced matcha glass on a contemporary kitchen counter",
  "fellow-stagg-ekg-hervidor-temperatura-matcha":
    "Sculptural matte black electric gooseneck kettle on its sleek temperature-controlled base next to a steaming ceramic matcha bowl and wooden tea tray in clean architectural light",
  "batidor-bambu-chasen-vs-espumador-electrico-matcha":
    "Split tabletop comparison showing a traditional hand-carved bamboo chasen whisk on the left and a sleek stainless electric handheld frother wand on the right beside two frothy matcha bowls",
};

// ---------------------------------------------------------------------------
// 160 TRANSACTIONAL ARTICLES (16 top, 75 single, 33 product-type, 14 brand, 22 vs)
// ---------------------------------------------------------------------------
const TRANSACTIONAL_RAW = [
  // === 16 TOP-RANKING (2 per commercial cluster + 4 core niche rankings) ===
  [
    "top-ranking",
    "matcha-ceremonial-origenes",
    "mejores-te-matcha-ceremonial-calidad-precio",
    "mejores te matcha ceremonial calidad precio",
    "Mejores Tés Matcha Ceremoniales Calidad Precio en Amazon",
    "Comparamos los mejores tés matcha ceremoniales de Japón (Ippodo, Matcha & CO, Naoki, NaturaleBio y Jade Leaf) por origen, sabor umami y precio por taza.",
    ["Ippodo Tea Sayaka", "Matcha & CO Ceremonial", "Naoki Superior Blend", "NaturaleBio Ceremonial", "Jade Leaf Ceremonial", "Clearspring Ceremonial"],
  ],
  [
    "top-ranking",
    "matcha-ceremonial-origenes",
    "mejores-marcas-te-matcha-japones-amazon",
    "mejores marcas te matcha japones amazon",
    "Top Marcas de Té Matcha Japonés Más Valoradas en Amazon",
    "Ranking definitivo de marcas japonesas y europeas de té matcha en Amazon España y USA: analizamos trazabilidad en Uji y Kagoshima, frescura y costo real.",
    ["Ippodo Tea", "Marukyu Koyamaen", "Matcha & CO", "Naoki Matcha", "Encha Organic", "NaturaleBio"],
  ],
  [
    "top-ranking",
    "matcha-latte-culinario",
    "mejores-te-matcha-latte-culinario",
    "mejores te matcha para latte y culinario",
    "Mejores Tés Matcha Grado Latte y Culinario en Amazon",
    "Selección de los mejores tés matcha para matcha latte diario y repostería en Amazon: Jade Leaf Culinary, Encha Latte, NaturaleBio 100g, Biotona y Sevenhills.",
    ["Jade Leaf Culinary 100g", "Encha Latte Grade", "NaturaleBio Bio 100g", "Biotona Bio Matcha", "Sevenhills Organic Matcha", "Vahdam Culinary Matcha"],
  ],
  [
    "top-ranking",
    "matcha-latte-culinario",
    "mejores-te-matcha-con-colageno-funcionales",
    "mejores te matcha con colageno",
    "Mejores Tés Matcha con Colágeno y Mezclas Funcionales",
    "Analizamos los mejores matchas con colágeno hidrolizado y magnesio en Amazon (Matcha & CO Collagen, Vital Proteins Matcha) evaluando dosis, sabor y precio.",
    ["Matcha & CO Matcha Collagen", "Vital Proteins Matcha Collagen", "Matchaflix Sabores", "Golde Pure Matcha"],
  ],
  [
    "top-ranking",
    "batidores-chasen-bambu",
    "mejores-batidores-bambu-chasen-matcha",
    "mejores batidores de bambu chasen para matcha",
    "Mejores Batidores de Bambú Chasen para Matcha en Amazon",
    "Comparativa de los mejores batidores chasen de 80 y 100 puntas en Amazon (Matcha & CO, Jade Leaf, BambooMN, Naoki) para lograr microespuma sin roturas.",
    ["Matcha & CO Chasen 100 puntas", "Jade Leaf Bamboo Whisk 80 puntas", "BambooMN Chasen 100 puntas", "Naoki Handcrafted Chasen", "DoMatcha Bamboo Whisk"],
  ],
  [
    "top-ranking",
    "batidores-chasen-bambu",
    "mejores-cucharas-medidoras-chashaku-matcha",
    "mejores cucharas medidoras chashaku te matcha",
    "Mejores Cucharas Chashaku y Medidoras de 1 g para Matcha",
    "Guía comparativa de cucharas tradicionales de bambú chashaku y medidoras de acero inoxidable de 1 g y 2 g en Amazon para dosificar tu matcha con exactitud.",
    ["Tealyra Perfect Matcha Spoon", "BambooMN Chashaku", "Matcha & CO Cuchara Medidora", "Jade Leaf Chashaku"],
  ],
  [
    "top-ranking",
    "tazones-chawan-kits-matcha",
    "mejores-kits-preparacion-te-matcha",
    "mejores kits preparacion te matcha amazon",
    "Mejores Kits de Preparación de Té Matcha Completos en Amazon",
    "Ranking de los kits de té matcha más completos con chawan, chasen, kusenaoshi y tamiz: Artcome 7 piezas, Buucup con pico, Jade Leaf, Matcha & CO y Joiish.",
    ["Artcome Matcha Set 7 piezas", "Buucup Set Cerámica 5 piezas", "Jade Leaf Complete Starter Set", "Matcha & CO Kit Iniciación", "Joiish Matcha Set"],
  ],
  [
    "top-ranking",
    "tazones-chawan-kits-matcha",
    "mejores-tazones-chawan-ceramica-matcha",
    "mejores tazones chawan ceramica te matcha",
    "Mejores Tazones Chawan de Cerámica y Vidrio para Matcha",
    "Comparamos los mejores cuencos chawan tradicionales y con pico vertedor katakuchi en Amazon (Buucup, Artcome, Tealyra, Jade Leaf Glass) por capacidad y base.",
    ["Buucup Chawan con Pico", "Artcome Chawan Japonés", "Tealyra Chawan Artesanal", "Jade Leaf Glass Matcha Bowl"],
  ],
  [
    "top-ranking",
    "espumadores-electricos-matcha",
    "mejores-espumadores-electricos-matcha",
    "mejores espumadores electricos para te matcha",
    "Mejores Espumadores Eléctricos para Té Matcha sin Grumos",
    "Top espumadores de mano y jarras eléctricas en Amazon para batir matcha y espumar leche: Subminimal NanoFoamer, Zulay Milk Boss, PowerLix y Aeroccino 4.",
    ["Subminimal NanoFoamer Lithium", "Zulay Kitchen Milk Boss", "PowerLix 19000 RPM", "Nespresso Aeroccino 4", "Severin Spuma 700 Plus", "Cecotec Power Moca Spume"],
  ],
  [
    "top-ranking",
    "espumadores-electricos-matcha",
    "mejores-jarras-espumadoras-leche-matcha-latte",
    "mejores jarras espumadoras leche matcha latte",
    "Mejores Jarras Espumadoras Automáticas para Matcha Latte",
    "Comparamos jarras eléctricas con espuma fría y control de temperatura (Aeroccino 4, Severin Spuma 700 Plus, Cecotec Spume 5000, Bialetti MK01) para lattes.",
    ["Nespresso Aeroccino 4", "Severin Spuma 700 Plus", "Cecotec Power Moca Spume 5000", "Bialetti Milk Frother MK01"],
  ],
  [
    "top-ranking",
    "temperatura-conservacion-matcha",
    "mejores-hervidores-control-temperatura-matcha",
    "mejores hervidores control temperatura te matcha",
    "Mejores Hervidores con Control de Temperatura 75–80 °C",
    "Ranking de hervidores cuello de cisne y eléctricos con ajuste a 70–80 °C en Amazon para no quemar el matcha: Fellow Stagg EKG, Cosori, Timemore Fish y Cecotec.",
    ["Fellow Stagg EKG", "Cosori Gooseneck Control Temperatura", "Timemore Fish Smart Kettle", "Cecotec ThermoSense"],
  ],
  [
    "top-ranking",
    "temperatura-conservacion-matcha",
    "mejores-basculas-precision-latas-hermeticas-matcha",
    "mejores basculas precision y latas hermeticas matcha",
    "Mejores Básculas 0.1 g y Botes Herméticos para Té Matcha",
    "Selección de básculas digitales de 0.1 g (Timemore Black Mirror, Hario V60) y botes al vacío anti-UV (Fellow Atmos) para pesar y conservar fresco tu matcha.",
    ["Timemore Black Mirror Basic 2", "Hario V60 Drip Scale", "Fellow Atmos Vacuum Canister", "Weightman Pocket Scale 0.1g"],
  ],
  [
    "top-ranking",
    "tazones-chawan-kits-matcha",
    "mejores-tamices-coladores-furui-matcha",
    "mejores tamices coladores furui te matcha",
    "Mejores Tamices y Coladores Finos Furui para Matcha",
    "Comparamos tamices japoneses en lata Kotobuki y coladores de malla ultrafina de acero inoxidable en Amazon para eliminar el 100% de los grumos antes de batir.",
    ["Kotobuki Tamiz Lata Furui", "MatchaDNA Stainless Sifter", "Tealyra Tamiz Fino", "Artcome Colador Matcha"],
  ],
  [
    "top-ranking",
    "temperatura-conservacion-matcha",
    "mejores-termos-vasos-llevar-matcha",
    "mejores termos y vasos para llevar te matcha",
    "Mejores Termos Cerámicos y Vasos para Llevar Matcha",
    "Analizamos los mejores termos con interior cerámico y vasos de doble pared en Amazon (Fellow Carter Move Mug, Zojirushi, Bodum Pavina) sin sabor metálico.",
    ["Fellow Carter Move Mug", "Zojirushi SM-SD48", "Bodum Pavina Doble Pared", "Stanley Quencher Iced Matcha"],
  ],
  [
    "top-ranking",
    "matcha-ceremonial-origenes",
    "mejores-te-matcha-ecologicos-certificados-bio",
    "mejores te matcha ecologicos bio certificado",
    "Mejores Tés Matcha Ecológicos Certificados BIO y JAS",
    "Selección de matchas con doble certificación orgánica japonesa y europea (Clearspring, Encha, Matcha & CO, NaturaleBio, Yoshien) sin pesticidas ni aditivos.",
    ["Clearspring Ceremonial Bio", "Encha Organic Ceremonial", "Matcha & CO Ecológico", "NaturaleBio Bio Uji", "Yoshien Bio Matcha"],
  ],
  [
    "top-ranking",
    "tazones-chawan-kits-matcha",
    "mejores-kits-matcha-para-regalar",
    "mejores kits de te matcha para regalar",
    "Mejores Sets y Estuches de Té Matcha para Regalar en Amazon",
    "Guía de compra con los sets de regalo de ceremonia del matcha mejor presentados en Amazon (Artcome, Tealyra Gift Set, Matcha & CO Pack, Aprika Life).",
    ["Artcome Gift Set 7 piezas", "Tealyra Matcha Gift Set", "Matcha & CO Kit Regalo", "Aprika Life Set Artesanal"],
  ],

  // === 75 SINGLE-PRODUCT (Real verifiable Amazon ES & US models) ===
  // Ceremonial Matcha (22)
  ["single-product", "matcha-ceremonial-origenes", "ippodo-tea-sayaka-matcha-ceremonial", "ippodo sayaka matcha opiniones", "Ippodo Tea Sayaka-no-Mukashi: Análisis y Opiniones", "Reseña profunda de Ippodo Sayaka 40 g de Kioto: perfil umami equilibrado, costo por taza de 2 g, preparación en usucha y koicha y comparativa con Ikuyo.", ["Ippodo Tea Sayaka 40g", "Ippodo Tea Ikuyo", "Marukyu Koyamaen Isuzu"]],
  ["single-product", "matcha-ceremonial-origenes", "ippodo-tea-ikuyo-matcha-analisis", "ippodo ikuyo matcha analisis", "Ippodo Tea Ikuyo-no-Mukashi: Análisis y Precio por Taza", "Analizamos Ippodo Ikuyo (30 g y bolsa 100 g): el equilibrio japonés para uso diario y matcha latte premium, con notas de cata y alternativas en Amazon.", ["Ippodo Tea Ikuyo 30g/100g", "Ippodo Tea Sayaka", "Naoki Superior Blend"]],
  ["single-product", "matcha-ceremonial-origenes", "ippodo-tea-ummon-matcha-ceremonial", "ippodo ummon matcha reseña", "Ippodo Tea Ummon-no-Mukashi: Análisis del Tope de Gama", "Evaluamos Ippodo Ummon (20 g / 40 g), la lata más rica en umami de Ippodo Kioto: cuándo compensa pagarlo para koicha ceremonial frente a Sayaka.", ["Ippodo Tea Ummon 20g/40g", "Ippodo Tea Sayaka", "Marukyu Koyamaen Wako"]],
  ["single-product", "matcha-ceremonial-origenes", "ippodo-tea-horai-no-mukashi-analisis", "ippodo horai matcha analisis", "Ippodo Tea Horai-no-Mukashi 20 g: Opiniones y Cata", "Probamos Ippodo Horai (versión 20 g equivalente a Sayaka): frescura en lata pequeña sin oxidación, costo por ración y para qué perfil de bebedor encaja.", ["Ippodo Tea Horai 20g", "Ippodo Tea Sayaka 40g", "Naoki Uji First Spring"]],
  ["single-product", "matcha-ceremonial-origenes", "matcha-and-co-te-matcha-ceremonial-ecologico", "matcha and co te matcha ceremonial opiniones", "Matcha & CO Té Matcha Ceremonial Ecológico: Análisis Real", "Análisis técnico del superventas español Matcha & CO (30 g y 80 g de Uji): color, solubilidad, sabor con agua y leche, costo por taza y pros/contras.", ["Matcha & CO Ceremonial 30g/80g", "NaturaleBio Ceremonial", "Matchaflix Ceremonial"]],
  ["single-product", "matcha-ceremonial-origenes", "matcha-and-co-matcha-reserve-analisis", "matcha and co reserve analisis", "Matcha & CO Té Matcha Reserve: ¿Vale la Pena la Gama Alta?", "Analizamos Matcha & CO Reserve de primera cosecha frente al Ceremonial estándar de la misma marca: dulzor umami, precio por gramo y si merece el salto.", ["Matcha & CO Matcha Reserve", "Matcha & CO Ceremonial", "Ippodo Sayaka"]],
  ["single-product", "matcha-ceremonial-origenes", "naturalebio-te-matcha-ceremonial-ecologico", "naturalebio te matcha ceremonial opiniones", "NaturaleBio Té Matcha Ceremonial Ecológico 100 g: Análisis", "Reseña honesta del matcha más vendido en Amazon España: NaturaleBio 100 g y 30 g de Japón. Rendimiento de 50 tazas, sabor real y riesgos de oxidación.", ["NaturaleBio Matcha Ceremonial 100g", "Matcha & CO Ceremonial", "Matchaflix 100g"]],
  ["single-product", "matcha-ceremonial-origenes", "matchaflix-te-matcha-premium-ecologico", "matchaflix te matcha opiniones analisis", "Matchaflix Té Matcha Ecológico de Kagoshima: Análisis", "Evaluamos Matchaflix 30 g y 100 g ecológico de Kagoshima: perfil vegetal suave, espuma con chasen y comparativa directa frente a Matcha & CO y NaturaleBio.", ["Matchaflix Ceremonial 30g/100g", "Matcha & CO", "NaturaleBio"]],
  ["single-product", "matcha-ceremonial-origenes", "naoki-matcha-superior-ceremonial-blend", "naoki matcha superior ceremonial blend opiniones", "Naoki Matcha Superior Ceremonial Blend 40 g: Análisis", "Por qué Naoki Superior Blend de Uji es uno de los favoritos calidad-precio en Amazon: análisis de frescura, primera cosecha, cata en usucha y costo por taza.", ["Naoki Superior Ceremonial Blend 40g", "Jade Leaf Ceremonial", "Ippodo Ikuyo"]],
  ["single-product", "matcha-ceremonial-origenes", "naoki-matcha-chiran-harvest-kagoshima", "naoki matcha chiran harvest analisis", "Naoki Matcha Chiran Harvest (Kagoshima): Cata y Opiniones", "Reseña del monovarietal Naoki Chiran Harvest 40 g de Kagoshima: notas tostadas y avellanadas, bajo amargor y comparación frente al Superior Blend de Uji.", ["Naoki Chiran Harvest 40g", "Naoki Superior Blend", "Naoki Yame Blend"]],
  ["single-product", "matcha-ceremonial-origenes", "naoki-matcha-yame-fragrant-blend", "naoki matcha yame fragrant blend opiniones", "Naoki Matcha Yame Fragrant Blend (Fukuoka): Análisis", "Evaluamos el matcha de Yame de Naoki: aroma dulce de nuez, cuerpo sedoso ideal para usucha puro y comparativa contra blends tradicionales de Kioto.", ["Naoki Yame Fragrant Blend 40g", "Naoki Superior Blend", "Ippodo Sayaka"]],
  ["single-product", "matcha-ceremonial-origenes", "jade-leaf-matcha-ceremonial-organico", "jade leaf matcha ceremonial opiniones", "Jade Leaf Matcha Ceremonial Orgánico 30 g: Análisis", "Análisis del superventas de Amazon.com Jade Leaf Ceremonial USDA Organic: origen Uji/Kagoshima, rendimiento real, espuma y comparativa con Naoki y Encha.", ["Jade Leaf Ceremonial 30g", "Naoki Superior Blend", "Encha Ceremonial"]],
  ["single-product", "matcha-ceremonial-origenes", "jade-leaf-teahouse-edition-ceremonial", "jade leaf teahouse edition matcha analisis", "Jade Leaf Teahouse Edition Ceremonial: Análisis Completo", "Revisamos la gama alta Teahouse Edition de Jade Leaf (primera cosecha): diferencias reales en umami y precio por gramo frente al Jade Leaf Ceremonial clásico.", ["Jade Leaf Teahouse Edition 30g", "Jade Leaf Ceremonial", "Ippodo Ikuyo"]],
  ["single-product", "matcha-ceremonial-origenes", "encha-matcha-ceremonial-organico-uji", "encha ceremonial organic matcha opiniones", "Encha Ceremonial Organic Matcha de Uji: Análisis y Cata", "Reseña de Encha Ceremonial 100% orgánico directo de granja en Uji: trazabilidad, color verde brillante, perfil limpio sin astringencia y precio por taza.", ["Encha Ceremonial Organic 30g/60g", "Jade Leaf Ceremonial", "Naoki Superior Blend"]],
  ["single-product", "matcha-ceremonial-origenes", "clearspring-organic-japanese-matcha-ceremonial", "clearspring matcha ceremonial opiniones", "Clearspring Organic Matcha Ceremonial 30 g: Análisis", "Análisis del clásico matcha ecológico europeo Clearspring de Uji: certificación Soil Association, textura fina y cómo rinde frente a Matcha & CO.", ["Clearspring Ceremonial 30g", "Matcha & CO Ceremonial", "Biotona Bio Matcha"]],
  ["single-product", "matcha-ceremonial-origenes", "marukyu-koyamaen-isuzu-matcha-analisis", "marukyu koyamaen isuzu opiniones", "Marukyu Koyamaen Isuzu 40 g: Análisis de Matcha de Uji", "Evaluamos Marukyu Koyamaen Isuzu, uno de los ceremoniales de diario más respetados por maestros del té en Japón: notas cremosas y cómo comprarlo fresco.", ["Marukyu Koyamaen Isuzu 40g", "Marukyu Koyamaen Aoarashi", "Ippodo Sayaka"]],
  ["single-product", "matcha-ceremonial-origenes", "marukyu-koyamaen-aoarashi-matcha-analisis", "marukyu koyamaen aoarashi opiniones", "Marukyu Koyamaen Aoarashi 40 g: Análisis Calidad-Precio", "Reseña de Aoarashi, la puerta de entrada a la casa centenaria Marukyu Koyamaen: sabor refrescante para usucha ligero y matcha lattes de alta escuela.", ["Marukyu Koyamaen Aoarashi 40g", "Marukyu Koyamaen Isuzu", "Ippodo Ikuyo"]],
  ["single-product", "matcha-ceremonial-origenes", "marukyu-koyamaen-wako-matcha-analisis", "marukyu koyamaen wako opiniones", "Marukyu Koyamaen Wako 40 g: Análisis Ceremonial Premium", "Analizamos Wako de Marukyu Koyamaen: dulzor cremoso sin amargor para ceremonia tradicional usucha, precio por taza y comparativa contra Ippodo Ummon.", ["Marukyu Koyamaen Wako 40g", "Ippodo Ummon", "Marukyu Koyamaen Isuzu"]],
  ["single-product", "matcha-ceremonial-origenes", "mizuba-tea-daily-matcha-uji-analisis", "mizuba daily matcha opiniones", "Mizuba Tea Co. Daily Matcha de Uji: Análisis y Opiniones", "Probamos Mizuba Daily Matcha (40 g): cosecha familiar de Uji enfocada en el equilibrio diario, espuma estable y comparativa con Naoki y Encha.", ["Mizuba Daily Matcha 40g", "Naoki Superior Blend", "Encha Ceremonial"]],
  ["single-product", "matcha-ceremonial-origenes", "domatcha-organic-ceremonial-matcha-analisis", "domatcha organic ceremonial opiniones", "DoMatcha Organic Ceremonial 30 g / 80 g: Análisis", "Reseña de DoMatcha Orgánico Ceremonial (Kagoshima/Uji): tradición de molino de granito, formatos disponibles en Amazon y relación calidad-precio.", ["DoMatcha Organic Ceremonial 30g/80g", "Jade Leaf Ceremonial", "Encha Ceremonial"]],
  ["single-product", "matcha-ceremonial-origenes", "rishi-tea-ceremonial-matcha-organico", "rishi tea ceremonial matcha opiniones", "Rishi Tea Organic Ceremonial Matcha 30 g: Análisis", "Evaluamos Rishi Tea Teahouse Matcha orgánico en lata hermética: dulzor limpio, notas de edamame fresco y posicionamiento frente a Ippodo y Encha.", ["Rishi Tea Ceremonial Matcha 30g", "Encha Ceremonial", "Mizuba Daily Matcha"]],
  ["single-product", "matcha-ceremonial-origenes", "midori-spring-ceremonial-gold-class", "midori spring gold class matcha opiniones", "Midori Spring Ceremonial Gold Class: Análisis y Cata", "Análisis del matcha orgánico certificado JAS/USDA Midori Spring Gold Class: granulometría ultrafina, intensidad aromática y costo real por ración.", ["Midori Spring Gold Class 30g", "Encha Ceremonial", "Jade Leaf Ceremonial"]],

  // Latte, Culinary & Functional Matcha (16)
  ["single-product", "matcha-latte-culinario", "jade-leaf-matcha-culinary-grade-100g", "jade leaf culinary matcha 100g opiniones", "Jade Leaf Matcha Organic Culinary Grade 100 g: Análisis", "Reseña del matcha culinario más vendido en Amazon: rendimiento de 50 tazas en lattes, smoothies y horneado, sabor frente a leche vegetal y precio por taza.", ["Jade Leaf Organic Culinary 100g", "NaturaleBio 100g", "FGO Organic Matcha"]],
  ["single-product", "matcha-latte-culinario", "encha-matcha-organico-grado-latte", "encha latte grade matcha opiniones", "Encha Latte Grade Organic Matcha 60 g: Análisis Real", "Analizamos el grado Latte específico de Encha: diseñado para atravesar leche de avena o almendra sin amargar, costo por taza y comparativa con su Ceremonial.", ["Encha Latte Grade 60g", "Encha Ceremonial", "Jade Leaf Culinary"]],
  ["single-product", "matcha-latte-culinario", "encha-matcha-culinario-organico-reposteria", "encha culinary grade matcha analisis", "Encha Culinary Grade Organic Matcha: Análisis para Cocina", "Evaluamos Encha grado culinario para repostería, galletas, helados y batidos verdes: intensidad de clorofila tras hornear y rendimiento económico.", ["Encha Culinary Grade 60g", "Jade Leaf Culinary", "Vahdam Culinary Matcha"]],
  ["single-product", "matcha-latte-culinario", "clearspring-matcha-premium-grade-40g", "clearspring matcha premium grade analisis", "Clearspring Organic Matcha Premium Grade 40 g: Análisis", "Diferencias reales del Clearspring Premium frente a su lata Ceremonial: un matcha japonés ecológico versátil para lattes diarios y cocina saludable.", ["Clearspring Premium Grade 40g", "Clearspring Ceremonial 30g", "Biotona Bio Matcha"]],
  ["single-product", "matcha-latte-culinario", "biotona-bio-matcha-80g-analisis", "biotona bio matcha opiniones", "Biotona Bio Matcha 80 g (Uji): Análisis y Opiniones", "Reseña de Biotona Bio Matcha ecológico en bolsa de 80 g muy popular en herbolarios y Amazon España: rendimiento, perfil de sabor y conservación.", ["Biotona Bio Matcha 80g", "Clearspring Premium", "NaturaleBio 100g"]],
  ["single-product", "matcha-latte-culinario", "sevenhills-wholefoods-organic-matcha-powder", "sevenhills wholefoods matcha opiniones", "Sevenhills Wholefoods Organic Matcha 100 g / 250 g: Análisis", "Evaluamos el formato ahorro de Sevenhills Wholefoods en Amazon: coste ultrabajo por taza para repostería y smoothies, pros, contras y prueba de color.", ["Sevenhills Wholefoods Matcha 100g/250g", "NaturaleBio 100g", "FGO Organic Matcha"]],
  ["single-product", "matcha-latte-culinario", "vahdam-japanese-culinary-matcha-analisis", "vahdam matcha japones opiniones", "Vahdam Japanese Matcha Green Tea Powder: Análisis", "Reseña del matcha japonés de Shizuoka/Uji comercializado por Vahdam en Amazon: frescura sellada al vacío, versión natural vs vainilla y precio por taza.", ["Vahdam Japanese Culinary Matcha", "Vahdam Vanilla Matcha", "Jade Leaf Culinary"]],
  ["single-product", "matcha-latte-culinario", "chamberlain-coffee-matcha-analisis", "chamberlain coffee matcha opiniones", "Chamberlain Coffee Matcha Powder: Análisis Honesto", "¿Puro marketing o buen matcha para latte? Analizamos Chamberlain Coffee Matcha (Original, Vanilla y Mango), origen japonés, precio por gramo y rivales.", ["Chamberlain Coffee Matcha", "Jade Leaf Matcha", "Golde Pure Matcha"]],
  ["single-product", "matcha-latte-culinario", "matcha-and-co-matcha-collagen-300g", "matcha and co matcha collagen opiniones", "Matcha & CO Matcha Collagen 300 g: Análisis y Composición", "Desglosamos Matcha & CO con péptidos de colágeno tipo I y III, magnesio y ácido hialurónico: solubilidad, sabor real, dosis diaria y costo mensual.", ["Matcha & CO Matcha Collagen 300g", "Vital Proteins Matcha Collagen", "Matcha & CO Ceremonial"]],
  ["single-product", "matcha-latte-culinario", "vital-proteins-matcha-collagen-analisis", "vital proteins matcha collagen opiniones", "Vital Proteins Matcha Collagen Peptides: Análisis", "Reseña del suplemento de colágeno bovino con té matcha japonés Vital Proteins en Amazon: aporte proteico por cazo, sabor en leche y comparativa directa.", ["Vital Proteins Matcha Collagen", "Matcha & CO Matcha Collagen", "Encha Latte Grade"]],
  ["single-product", "matcha-latte-culinario", "matchaflix-matcha-sabores-vainilla-coco-mango", "matchaflix sabores vainilla coco mango opiniones", "Matchaflix Matcha con Sabores (Vainilla, Coco, Mango): Análisis", "Probamos los matchas aromatizados de Matchaflix en formato 100 g: si llevan azúcar añadido o aromas naturales, para quién funcionan y alternativas.", ["Matchaflix Sabores 100g", "Vahdam Vanilla Matcha", "Matchaflix Ceremonial"]],
  ["single-product", "matcha-latte-culinario", "kusmi-tea-matcha-bio-analisis", "kusmi tea matcha bio opiniones", "Kusmi Tea Matcha Bio en Lata: Análisis y Opiniones", "Evaluamos el matcha orgánico en lata de la casa parisina Kusmi Tea: calidad del polvo, precio por gramo, perfil aromático y comparativa con Clearspring.", ["Kusmi Tea Matcha Bio", "Clearspring Ceremonial", "Matcha & CO"]],
  ["single-product", "matcha-latte-culinario", "ito-en-matcha-green-tea-powder-analisis", "ito en matcha powder opiniones", "Ito En Matcha Green Tea (Polvo y Oi Ocha): Análisis", "Analizamos las opciones de Ito En Japón en Amazon (polvo culinario, versión dulce para iced latte y bolsitas Oi Ocha con matcha): pros, contras y uso.", ["Ito En Matcha Green Tea Powder", "Ito En Oi Ocha Matcha", "Jade Leaf Culinary"]],
  ["single-product", "matcha-latte-culinario", "pukka-supreme-matcha-green-bolsitas", "pukka supreme matcha green opiniones", "Pukka Supreme Matcha Green Bio: Análisis en Bolsitas", "Aclaramos qué lleva realmente Pukka Supreme Matcha Green (Sencha + ~2% matcha): cuándo tiene sentido frente al polvo puro y coste por infusión.", ["Pukka Supreme Matcha Green", "Ito En Oi Ocha Matcha", "Clearspring Matcha"]],
  ["single-product", "matcha-latte-culinario", "navitas-organics-matcha-powder-analisis", "navitas organics matcha powder opiniones", "Navitas Organics Matcha Powder 85 g: Análisis Real", "Reseña del superfood Navitas Organics Matcha en bolsa resellable: sabor herbal para batidos verdes, certificación USDA Organic y precio frente a Jade Leaf.", ["Navitas Organics Matcha 85g", "Jade Leaf Culinary", "Terrasoul Matcha"]],
  ["single-product", "matcha-latte-culinario", "fgo-organic-matcha-culinary-analisis", "fgo organic culinary matcha opiniones", "FGO Organic Culinary Matcha (113 g / 454 g): Análisis", "Evaluamos From Great Origins (FGO) Organic Matcha en Amazon.com: el formato económico de cocina y repostería analizado en color, frescura y rendimiento.", ["FGO Organic Culinary Matcha", "Jade Leaf Culinary", "Sevenhills Wholefoods"]],

  // Kits Completos (10)
  ["single-product", "tazones-chawan-kits-matcha", "artcome-kit-te-matcha-japones-7-piezas", "artcome kit te matcha 7 piezas opiniones", "Artcome Japanese Matcha Tea Set 7 Piezas: Análisis", "Reseña completa del kit de ceremonia más completo de Amazon (chawan con pico, chasen 100 puntas, kusenaoshi, tamiz, chashaku y paño): acabados y durabilidad.", ["Artcome Matcha Set 7 piezas", "Buucup Set 5 piezas", "Jade Leaf Ceremony Set"]],
  ["single-product", "tazones-chawan-kits-matcha", "buucup-kit-matcha-chawan-con-pico", "buucup kit matcha chawan pico opiniones", "Buucup Matcha Whisk Set 5 Piezas con Pico Vertedor: Análisis", "Analizamos el superventas Buucup de cerámica moteada con pico vertedor (500 ml), batidor de bambú y soporte a juego: ideal para iced matcha latte sin goteos.", ["Buucup Matcha Whisk Set 5 piezas", "Artcome Set 7 piezas", "Joiish Matcha Set"]],
  ["single-product", "tazones-chawan-kits-matcha", "jade-leaf-complete-matcha-starter-set", "jade leaf complete matcha starter set analisis", "Jade Leaf Complete Matcha Starter Set: Análisis", "Evaluamos el kit de iniciación de Jade Leaf con matcha orgánico incluido, batidor tradicional de bambú, tamiz y cuchara: ¿compensa frente a comprar suelto?", ["Jade Leaf Complete Starter Set", "Matcha & CO Kit Iniciación", "Artcome Set 7 piezas"]],
  ["single-product", "tazones-chawan-kits-matcha", "matcha-and-co-kit-iniciacion-matcha", "matcha and co kit iniciacion opiniones", "Matcha & CO Kit de Iniciación al Té Matcha: Análisis", "Reseña del pack de inicio de Matcha & CO (matcha ecológico + batidor chasen o espumador + cuchara medidora): precio del pack frente a compra por separado.", ["Matcha & CO Kit Iniciación", "Matchaflix Kit Iniciación", "Jade Leaf Starter Set"]],
  ["single-product", "tazones-chawan-kits-matcha", "matchaflix-kit-iniciacion-te-matcha", "matchaflix kit iniciacion matcha opiniones", "Matchaflix Kit de Iniciación Completo: Análisis y Opiniones", "Probamos el set de iniciación de Matchaflix en Amazon España con té de Kagoshima y utensilios de bambú: calidad del chasen y relación calidad-precio.", ["Matchaflix Kit Iniciación", "Matcha & CO Kit Iniciación", "Buucup Set 5 piezas"]],
  ["single-product", "tazones-chawan-kits-matcha", "joiish-matcha-whisk-set-ceramica-moteada", "joiish matcha whisk set opiniones", "Joiish Matcha Whisk Set Cerámica Moteada 5 Piezas: Análisis", "Evaluamos el kit cerámico minimalista Joiish con pico vertedor y soporte kusenaoshi: retención térmica, ergonomía del cuenco y comparativa con Buucup.", ["Joiish Matcha Whisk Set 5 piezas", "Buucup Set 5 piezas", "Artcome Set 7 piezas"]],
  ["single-product", "tazones-chawan-kits-matcha", "aprika-life-matcha-set-artesanal", "aprika life matcha set opiniones", "Aprika Life Matcha Set Artesanal (Chawan + Chasen): Análisis", "Análisis del juego artesanal Aprika Life de 4 piezas: peso de la cerámica, apertura del chasen de 100 puntas y para qué tipo de usuario destaca.", ["Aprika Life Matcha Set", "Artcome Set 7 piezas", "Tealyra Matcha Gift Set"]],
  ["single-product", "tazones-chawan-kits-matcha", "tealyra-matcha-gift-set-ceremonial", "tealyra matcha gift set opiniones", "Tealyra Matcha Gift Set Ceremonial: Análisis para Regalo", "Reseña del estuche ceremonial de Tealyra con presentación de regalo, cuenco de cerámica gruesa y utensilios tradicionales disponibles en Amazon.", ["Tealyra Matcha Gift Set", "Artcome Set 7 piezas", "Aprika Life Matcha Set"]],
  ["single-product", "tazones-chawan-kits-matcha", "matchadna-starter-kit-bambu-analisis", "matchadna matcha starter kit opiniones", "MatchaDNA Bamboo Starter Kit (Chasen + Soporte + Chashaku)", "Evaluamos el set compacto económico MatchaDNA sin cuenco: la opción más barata en Amazon para estrenar chasen con soporte kusenaoshi.", ["MatchaDNA Starter Kit", "BambooMN Kit Tradicional", "Jade Leaf Bamboo Whisk"]],
  ["single-product", "tazones-chawan-kits-matcha", "bamboomn-kit-ceremonia-matcha-4-piezas", "bamboomn matcha set 4 piezas opiniones", "BambooMN Matcha Set 4 Piezas: Análisis Calidad-Precio", "Análisis del set clásico de BambooMN (cuenco, chasen, chashaku y soporte): durabilidad del bambú natural y comparativa frente a Buucup y Artcome.", ["BambooMN Matcha Set 4 piezas", "Artcome Set 7 piezas", "MatchaDNA Starter Kit"]],

  // Chasen, Chawan, Chashaku & Sifters (11)
  ["single-product", "batidores-chasen-bambu", "matcha-and-co-batidor-bambu-chasen-100-puntas", "matcha and co batidor bambu chasen opiniones", "Matcha & CO Batidor de Bambú Chasen 100 Puntas: Análisis", "Reseña del chasen de 100 puntas de Matcha & CO: flexibilidad tras hidratar, velocidad para crear microespuma densa y consejos para prolongar su vida útil.", ["Matcha & CO Chasen 100 puntas", "BambooMN Chasen 100 puntas", "Jade Leaf Chasen 80 puntas"]],
  ["single-product", "batidores-chasen-bambu", "jade-leaf-traditional-bamboo-chasen-80-puntas", "jade leaf bamboo matcha whisk opiniones", "Jade Leaf Traditional Bamboo Matcha Whisk (80 Puntas): Análisis", "Probamos el batidor de bambú de 80 puntas de Jade Leaf: varillas más resistentes para uso diario y lattes, comparativa frente a modelos de 100 puntas.", ["Jade Leaf Bamboo Whisk 80 puntas", "Matcha & CO Chasen 100 puntas", "Naoki Bamboo Chasen"]],
  ["single-product", "batidores-chasen-bambu", "bamboomn-chasen-100-puntas-bambu-dorado", "bamboomn chasen 100 puntas opiniones", "BambooMN Chasen 100 Puntas (Bambú Dorado y Morado): Análisis", "Evaluamos los batidores BambooMN de 100 puntas disponibles en bambú dorado y morado (Kurotake): relación precio-duración y cómo evitar moho.", ["BambooMN Chasen 100 puntas", "Jade Leaf Bamboo Whisk", "Naoki Handcrafted Chasen"]],
  ["single-product", "batidores-chasen-bambu", "naoki-matcha-handcrafted-bamboo-chasen", "naoki matcha bamboo whisk opiniones", "Naoki Matcha Handcrafted Bamboo Chasen: Análisis", "Análisis del batidor artesanal tallado a mano de Naoki Matcha: densidad de hebras, agarre cómodo del mango y rendimiento con usucha ceremonial.", ["Naoki Handcrafted Bamboo Whisk", "BambooMN Chasen 100 puntas", "DoMatcha Bamboo Whisk"]],
  ["single-product", "batidores-chasen-bambu", "chasen-resina-pp-japones-desmontable", "chasen resina desmontable matcha opiniones", "Chasen de Resina PP Japonés Desmontable: Análisis y Uso", "¿Merece la pena un chasen de polipropileno apto para lavavajillas frente al bambú tradicional? Analizamos espuma, higiene en oficina y durabilidad.", ["Chasen Resina PP Desmontable", "BambooMN Chasen 100 puntas", "Zulay Milk Boss"]],
  ["single-product", "tazones-chawan-kits-matcha", "buucup-chawan-ceramica-pico-vertedor", "buucup chawan pico vertedor analisis", "Buucup Chawan Cerámica 500 ml con Pico Vertedor: Análisis", "Revisamos el cuenco katakuchi de Buucup por separado: anchura de base plana para batir en W, control del vertido sin derrames y compatibilidad con microondas.", ["Buucup Chawan 500 ml con Pico", "Artcome Chawan Japonés", "Jade Leaf Glass Bowl"]],
  ["single-product", "tazones-chawan-kits-matcha", "jade-leaf-modern-glass-matcha-bowl", "jade leaf glass matcha bowl opiniones", "Jade Leaf Modern Glass Matcha Bowl con Pico: Análisis", "Reseña del cuenco transparente de vidrio borosilicato de Jade Leaf: ventajas visuales para controlar grumos en el fondo y cuidados frente a la cerámica.", ["Jade Leaf Glass Matcha Bowl", "Buucup Chawan Cerámica", "Tealyra Chawan"]],
  ["single-product", "tazones-chawan-kits-matcha", "bodum-pavina-vasos-doble-pared-matcha", "bodum pavina doble pared iced matcha", "Bodum Pavina Vasos Térmicos Doble Pared: Análisis para Matcha", "Por qué los vasos Bodum Pavina de borosilicato son los favoritos para Iced Matcha Latte: cero condensación exterior, efecto capas y durabilidad.", ["Bodum Pavina Doble Pared", "Fellow Carter Move Mug", "Jade Leaf Glass Bowl"]],
  ["single-product", "batidores-chasen-bambu", "tealyra-cuchara-medidora-acero-matcha", "tealyra cuchara medidora matcha acero opiniones", "Tealyra Perfect Matcha Spoon Acero Inoxidable: Análisis", "Evaluamos la cuchara dosificadora metálica de media cucharadita (≈ 1–2 g) de Tealyra: precisión frente al chashaku de bambú y limpieza instantánea.", ["Tealyra Perfect Matcha Spoon", "BambooMN Chashaku", "Timemore Black Mirror"]],
  ["single-product", "tazones-chawan-kits-matcha", "kotobuki-tamiz-lata-furui-matcha", "kotobuki tamiz matcha furui opiniones", "Kotobuki Tamiz Japonés en Lata Furui: Análisis Anti-Grumos", "Reseña del tamiz japonés con tapa y empujador de acero Kotobuki: cómo tamiza el matcha sin ensuciar la encimera y por qué supera a un colador de cocina.", ["Kotobuki Tamiz Lata Furui", "MatchaDNA Tamiz Fino", "Artcome Tamiz"]],
  ["single-product", "batidores-chasen-bambu", "soporte-ceramica-kusenaoshi-matchadna", "soporte kusenaoshi chasen opiniones", "Soporte de Cerámica Kusenaoshi para Chasen: Análisis", "Por qué un soporte kusenaoshi de cerámica es imprescindible para que tu chasen de bambú no se deforme ni desarrolle moho: compatibilidad y tamaños.", ["MatchaDNA Soporte Kusenaoshi", "Artcome Kusenaoshi", "Buucup Kusenaoshi"]],

  // Electric Frothers & Milk Jugs (9)
  ["single-product", "espumadores-electricos-matcha", "subminimal-nanofoamer-lithium-espumador-matcha", "subminimal nanofoamer lithium matcha opiniones", "Subminimal NanoFoamer Lithium USB-C: Análisis para Matcha", "Prueba a fondo del espumador de microespuma barista NanoFoamer Lithium con mallas NanoScreen: calidad de latte art en leche de avena y disolución de matcha.", ["Subminimal NanoFoamer Lithium", "Zulay Kitchen Milk Boss", "Nespresso Aeroccino 4"]],
  ["single-product", "espumadores-electricos-matcha", "zulay-kitchen-milk-boss-espumador-matcha", "zulay milk boss espumador matcha opiniones", "Zulay Kitchen Milk Boss: Análisis del Espumador Superventas", "Evaluamos el espumador de mano más vendido de Amazon (13.000 RPM con soporte metálico): potencia real para disolver matcha sin grumos y duración de pilas.", ["Zulay Kitchen Milk Boss", "PowerLix 19000 RPM", "Subminimal NanoFoamer"]],
  ["single-product", "espumadores-electricos-matcha", "powerlix-espumador-electrico-19000-rpm", "powerlix espumador leche matcha opiniones", "PowerLix Espumador Eléctrico 19.000 RPM: Análisis Real", "Analizamos PowerLix de alta velocidad con soporte de acero inoxidable: cómo evitar salpicaduras al batir matcha y comparativa directa contra Zulay Milk Boss.", ["PowerLix 19000 RPM", "Zulay Kitchen Milk Boss", "Bodum Schiuma"]],
  ["single-product", "espumadores-electricos-matcha", "nespresso-aeroccino-4-espumador-matcha-latte", "nespresso aeroccino 4 matcha latte opiniones", "Nespresso Aeroccino 4 para Matcha Latte: Análisis Completo", "Reseña de la jarra automática Aeroccino 4 (4 modos: espuma fría, densa, ligera y leche caliente): limpieza en lavavajillas y cómo usarla correctamente con matcha.", ["Nespresso Aeroccino 4", "Nespresso Aeroccino 3", "Severin Spuma 700 Plus"]],
  ["single-product", "espumadores-electricos-matcha", "nespresso-aeroccino-3-espumador-analisis", "nespresso aeroccino 3 opiniones matcha", "Nespresso Aeroccino 3: Análisis para Matcha Latte Diario", "Evaluamos el clásico Aeroccino 3 frente al Aeroccino 4: facilidad de uso con un botón, temperatura de leche sin quemar y cuidados de su revestimiento.", ["Nespresso Aeroccino 3", "Nespresso Aeroccino 4", "Cecotec Power Moca Spume"]],
  ["single-product", "espumadores-electricos-matcha", "severin-spuma-700-plus-induccion-matcha", "severin spuma 700 plus opiniones matcha", "Severin Spuma 700 Plus SM 3587 (Inducción): Análisis", "Por qué la jarra de inducción Severin Spuma 700 Plus con control de temperatura (45–65 °C) y gran capacidad de 700 ml es ideal para preparar varios matcha lattes.", ["Severin Spuma 700 Plus SM 3587", "Nespresso Aeroccino 4", "Cecotec Power Moca Spume"]],
  ["single-product", "espumadores-electricos-matcha", "cecotec-power-moca-spume-5000-matcha", "cecotec power moca spume 5000 opiniones", "Cecotec Power Moca Spume 5000: Análisis Calidad-Precio", "Reseña del espumador de jarra económico más popular en Amazon España: sus 4 modos frío/caliente, potencia de 650 W y rendimiento con leche de avena barista.", ["Cecotec Power Moca Spume 5000", "Nespresso Aeroccino 4", "Severin Spuma 700 Plus"]],
  ["single-product", "espumadores-electricos-matcha", "bialetti-milk-frother-mk01-matcha", "bialetti mk01 espumador opiniones", "Bialetti Milk Frother MK01: Análisis para Matcha Latte", "Evaluamos el espumador automático de sobremesa Bialetti MK01: capacidad de 240 ml, espuma fría para iced matcha y comparativa con Cecotec y Aeroccino.", ["Bialetti Milk Frother MK01", "Cecotec Power Moca Spume 5000", "Nespresso Aeroccino 3"]],
  ["single-product", "espumadores-electricos-matcha", "bodum-schiuma-batidor-mano-matcha", "bodum schiuma espumador opiniones", "Bodum Schiuma Espumador de Mano: Análisis Minimalista", "Analizamos el económico batidor de mano Bodum Schiuma: cuándo basta su motor suave para espuma ligera y por qué PowerLix o Zulay rinden mejor con matcha espeso.", ["Bodum Schiuma", "Zulay Kitchen Milk Boss", "PowerLix 19000 RPM"]],

  // Kettles, Scales & Storage (7)
  ["single-product", "temperatura-conservacion-matcha", "fellow-stagg-ekg-hervidor-temperatura-matcha", "fellow stagg ekg hervidor te matcha opiniones", "Fellow Stagg EKG PID: Análisis para Té Matcha a 75 °C", "Reseña del icónico hervidor cuello de cisne Fellow Stagg EKG con control grado a grado y modo Hold 60 min: precisión térmica real para no amargar el matcha.", ["Fellow Stagg EKG", "Cosori Gooseneck Control Temperatura", "Timemore Fish Smart Kettle"]],
  ["single-product", "temperatura-conservacion-matcha", "cosori-hervidor-cuello-cisne-temperatura", "cosori hervidor cuello de cisne opiniones te verde", "Cosori Hervidor Cuello de Cisne (Preajuste 80 °C): Análisis", "Evaluamos el hervidor con control de temperatura más vendido en Amazon: 5 botones rápidos incluyendo 80 °C para té verde/matcha, función mantener calor y precio.", ["Cosori Gooseneck Control Temperatura", "Fellow Stagg EKG", "Timemore Fish Smart Kettle"]],
  ["single-product", "temperatura-conservacion-matcha", "timemore-fish-smart-kettle-matcha", "timemore fish smart hervidor opiniones", "Timemore Fish Smart Electric Kettle: Análisis para Matcha", "Analizamos el hervidor cuello de cisne Timemore Fish Smart: calentamiento ultrarrápido de 1500 W, barra táctil de temperatura y flujo laminar preciso.", ["Timemore Fish Smart Kettle", "Fellow Stagg EKG", "Cosori Gooseneck"]],
  ["single-product", "temperatura-conservacion-matcha", "timemore-black-mirror-basic-2-bascula", "timemore black mirror basic 2 bascula opiniones", "Timemore Black Mirror Basic 2 (0.1 g): Análisis para Matcha", "Por qué pesar 2.0 gramos exactos cambia tu matcha: reseña de la báscula recargable USB-C Timemore Black Mirror Basic 2 con respuesta rápida e impermeabilidad.", ["Timemore Black Mirror Basic 2", "Hario V60 Drip Scale", "Weightman Pocket Scale"]],
  ["single-product", "temperatura-conservacion-matcha", "hario-v60-drip-scale-bascula-precision", "hario v60 drip scale opiniones te", "Hario V60 Drip Scale VST-2000B: Análisis de Precisión 0.1 g", "Evaluamos la clásica báscula japonesa Hario V60 para pesar dosis de matcha y mililitros de agua exacta: precisión en el rango 2–200 g y autonomía de pilas.", ["Hario V60 Drip Scale VST-2000B", "Timemore Black Mirror Basic 2", "Greater Goods Scale"]],
  ["single-product", "temperatura-conservacion-matcha", "fellow-atmos-vacuum-canister-matcha", "fellow atmos bote vacio conservar te matcha", "Fellow Atmos Vacuum Canister Opaco: Análisis Conservación", "¿Evita la oxidación del matcha? Analizamos el bote hermético al vacío opaco Fellow Atmos de acero mate (0.4 L): cómo saca el oxígeno girando la tapa.", ["Fellow Atmos Vacuum Canister 0.4L", "Kotobuki Lata Hermética", "Fellow Carter Move Mug"]],
  ["single-product", "temperatura-conservacion-matcha", "fellow-carter-move-mug-termo-ceramico", "fellow carter move mug matcha opiniones", "Fellow Carter Move Mug (Interior Cerámico): Análisis Matcha", "Reseña del termo con recubrimiento cerámico True Taste que evita el regusto metálico al llevar matcha caliente o iced matcha latte durante horas.", ["Fellow Carter Move Mug", "Zojirushi SM-SD48", "Bodum Pavina"]],

  // === 33 PRODUCT-TYPE (Subcategories by origin, material, format, budget) ===
  ["product-type", "matcha-ceremonial-origenes", "te-matcha-de-uji-kioto-amazon", "te matcha de uji kioto comprar", "Té Matcha de Uji (Kioto) en Amazon: Qué Modelos Elegir", "Guía de compra especializada en matcha auténtico de Uji, la cuna histórica del té japonés: analizamos Ippodo, Marukyu Koyamaen, Matcha & CO, Naoki y Encha.", ["Ippodo Sayaka", "Matcha & CO Uji", "Naoki Superior Blend", "Encha Uji", "Clearspring Uji"]],
  ["product-type", "matcha-ceremonial-origenes", "te-matcha-de-kagoshima-organico", "te matcha de kagoshima organico", "Té Matcha de Kagoshima Orgánico: Mejores Opciones Amazon", "Por qué la región volcánica de Kagoshima lidera el cultivo ecológico japonés: comparamos Matchaflix, Naoki Chiran Harvest y DoMatcha disponibles en Amazon.", ["Matchaflix Kagoshima", "Naoki Chiran Harvest", "DoMatcha Kagoshima"]],
  ["product-type", "matcha-ceremonial-origenes", "te-matcha-de-nishio-yame-shizuoka", "te matcha de nishio yame shizuoka", "Matcha de Nishio, Yame y Shizuoka: Comparativa de Regiones", "Explora las alternativas regionales a Uji en Amazon: el dulzor tostado de Yame (Naoki), el cuerpo de Nishio (aiiya) y la frescura accesible de Shizuoka (Vahdam).", ["Naoki Yame Blend", "aiiya Nishio Ceremonial", "Vahdam Shizuoka"]],
  ["product-type", "matcha-ceremonial-origenes", "te-matcha-primera-cosecha-ichibancha", "te matcha primera cosecha ichibancha", "Té Matcha Primera Cosecha (Ichibancha): Cómo Comprarlo", "Qué garantiza realmente la etiqueta Ichibancha (cosecha de abril-mayo) y qué latas en Amazon ofrecen verdadera primera cosecha sin sobreprecio.", ["Ippodo Sayaka", "Naoki Uji First Spring", "Jade Leaf Teahouse Edition", "Matcha & CO Reserve"]],
  ["product-type", "matcha-ceremonial-origenes", "te-matcha-ceremonial-barato-menos-20-euros", "te matcha ceremonial menos de 20 euros", "Té Matcha Ceremonial por Menos de 20 €/$: Los Mejores", "Selección verificada de tés matcha japoneses de buena calidad por debajo de 20 €/$ en Amazon sin caer en polvos verdes oxidados ni mezclas chinas.", ["Matcha & CO 30g", "NaturaleBio 100g", "Matchaflix 30g", "Jade Leaf 30g"]],
  ["product-type", "matcha-ceremonial-origenes", "te-matcha-en-lata-hermetica-30g-40g", "te matcha en lata hermetica 30g 40g", "Té Matcha en Lata Hermética de 30 g y 40 g: Mejores Latas", "Por qué las latas metálicas opacas de 30–40 g conservan mejor la clorofila y qué modelos de Amazon traen doble tapa hermética interior.", ["Ippodo Sayaka 40g", "Matcha & CO 30g", "Clearspring 30g", "Rishi Tea 30g"]],
  ["product-type", "matcha-latte-culinario", "te-matcha-en-bolsa-100g-250g-ahorro", "te matcha en bolsa 100g 250g ahorro", "Té Matcha en Bolsas de 100 g y 250 g: Máximo Ahorro", "Comparativa de formatos grandes resellables en Amazon (NaturaleBio, Jade Leaf, Sevenhills, FGO) para familias, lattes diarios y repostería con mínimo costo por taza.", ["NaturaleBio 100g", "Jade Leaf Culinary 100g", "Sevenhills 250g", "FGO Organic 113g"]],
  ["product-type", "matcha-latte-culinario", "te-matcha-en-sobres-monodosis-sticks-viaje", "te matcha sobres monodosis sticks viaje", "Té Matcha en Sobres Monodosis (Sticks) para Viajar", "Ventajas de los sobres individuales sellados con nitrógeno para oficina y viajes: analizamos Jade Leaf Single Serve, Ito En y Matcha & CO packs portátiles.", ["Jade Leaf Single Serve Sticks", "Ito En Matcha Sticks", "Encha Travel Packets"]],
  ["product-type", "matcha-latte-culinario", "te-matcha-bajo-en-cafeina-o-descafeinado", "te matcha descafeinado o bajo en cafeina", "Té Matcha Descafeinado y Bajo en Cafeína: Opciones Reales", "Explicamos el proceso de descafeinado natural con agua y comparamos las alternativas reales disponibles en Amazon (DoMatcha Decaf, Hojicha orgánico en polvo).", ["DoMatcha Decaf Matcha", "Jade Leaf Hojicha Powder", "Matcha & CO Hojicha"]],
  ["product-type", "matcha-latte-culinario", "te-matcha-sin-azucar-ni-aditivos-keto", "te matcha sin azucar keto puro", "Té Matcha 100% Puro Sin Azúcar ni Leche en Polvo (Keto)", "Cómo evitar las mezclas comerciales cargadas de azúcar en Amazon y los mejores polvos 100% Camellia sinensis aptos para dieta keto y ayuno.", ["Encha Organic", "Naoki Superior Blend", "Matcha & CO Ecológico", "NaturaleBio Bio"]],
  ["product-type", "matcha-latte-culinario", "te-matcha-con-vainilla-cacao-sabores-naturales", "te matcha con vainilla cacao sabores", "Té Matcha con Vainilla, Cacao y Frutas: Mejores Blends", "Comparamos matchas aromatizados en Amazon (Vahdam Vanilla, Matchaflix Coco/Mango, Chamberlain Vanilla, Matcha & CO Cacao) revisando ingredientes y azúcar.", ["Vahdam Vanilla Matcha", "Matchaflix Sabores", "Chamberlain Coffee Vanilla Matcha", "Matcha & CO Matcha Cacao"]],
  ["product-type", "matcha-latte-culinario", "te-matcha-para-reposteria-y-helados", "te matcha para reposteria y helados", "Mejor Té Matcha para Repostería, Galletas y Helados", "Qué grado culinario mantiene el color verde brillante tras pasar por el horno a 180 °C sin amargar tus tartas de queso, bizcochos ni helados caseros.", ["Jade Leaf Culinary Grade", "Encha Culinary Grade", "Sevenhills Wholefoods", "FGO Organic Matcha"]],
  ["product-type", "batidores-chasen-bambu", "batidor-chasen-100-puntas-microespuma", "batidor chasen 100 puntas microespuma", "Batidores Chasen de 100 Puntas: Los Mejores para Espuma", "Por qué el formato de 100 varillas finas (Hyakubon-date) es el rey del usucha cremoso y cuáles son los modelos de bambú natural mejor tallados en Amazon.", ["Matcha & CO Chasen 100 puntas", "BambooMN Chasen 100 puntas", "Naoki 100-Prong Chasen"]],
  ["product-type", "batidores-chasen-bambu", "batidor-chasen-80-puntas-resistente", "batidor chasen 80 puntas resistente", "Batidores Chasen de 80 Puntas: Mayor Resistencia Diaria", "Cuándo conviene comprar un chasen de 80 puntas más gruesas en lugar de 100 o 120: modelos destacados en Amazon para iniciación y uso intensivo.", ["Jade Leaf 80-Prong Chasen", "BambooMN 80-Prong Chasen", "DoMatcha Bamboo Whisk"]],
  ["product-type", "batidores-chasen-bambu", "batidor-chasen-bambu-negro-kurotake", "batidor chasen bambu negro morado kurotake", "Batidores Chasen de Bambú Negro/Morado (Kurotake)", "Características del bambú moteado Kurotake más denso y elástico frente al bambú dorado tradicional: qué marcas lo venden auténtico en Amazon.", ["BambooMN Purple Bamboo Chasen", "Tealyra Kurotake Chasen", "Artcome Dark Bamboo Whisk"]],
  ["product-type", "batidores-chasen-bambu", "batidor-chasen-resina-plastico-reutilizable", "batidor chasen de resina reutilizable", "Batidores Chasen de Resina Desmontables: Ventajas y Modelos", "Alternativa higiénica e irrompible al bambú tradicional para oficina, viajes o lavavajillas: modelos japoneses libres de BPA disponibles en Amazon.", ["Chasen Resina PP Japonés", "Fukui Resin Matcha Whisk", "MatchaDNA Bamboo Whisk"]],
  ["product-type", "batidores-chasen-bambu", "soportes-ceramica-kusenaoshi-chasen", "soporte ceramica kusenaoshi batidor matcha", "Soportes Kusenaoshi para Chasen: Mejores Modelos Amazon", "Cómo elegir un porta-batidor kusenaoshi de cerámica pesada y boca estable para conservar la curvatura de las hebras y secar sin humedad.", ["MatchaDNA Kusenaoshi", "Artcome Kusenaoshi", "Buucup Kusenaoshi"]],
  ["product-type", "batidores-chasen-bambu", "cucharas-chashaku-bambu-tradicional", "cuchara chashaku bambu te matcha", "Cucharas Chashaku de Bambú: Cuánto Miden y Cuál Comprar", "Guía de compra de cucharas curvas tradicionales chashaku (1 g raso por toma) en bambú dorado y oscuro, solas o con reposa-cucharas de cerámica.", ["BambooMN Chashaku", "Jade Leaf Chashaku", "Artcome Chashaku"]],
  ["product-type", "tazones-chawan-kits-matcha", "chawan-con-pico-vertedor-katakuchi", "tazon chawan con pico vertedor katakuchi", "Tazones Chawan con Pico Vertedor (Katakuchi): Top Amazon", "El formato imprescindible para preparar matcha latte e iced matcha sin derramar una gota al trasvasar al vaso: analizamos Buucup, Artcome, Joiish y Jade Leaf.", ["Buucup Katakuchi 500 ml", "Artcome Chawan con Pico", "Joiish Katakuchi", "Jade Leaf Glass Bowl"]],
  ["product-type", "tazones-chawan-kits-matcha", "chawan-vidrio-borosilicato-transparente", "tazon chawan de vidrio transparente matcha", "Cuencos Chawan de Vidrio Borosilicato: Pros y Modelos", "Ventajas del vidrio texturizado y borosilicato para ver el color jade y comprobar que no quedan grumos en el fondo: mejores opciones en Amazon.", ["Jade Leaf Modern Glass Bowl", "Tealyra Glass Matcha Bowl", "Buucup Cerámica"]],
  ["product-type", "tazones-chawan-kits-matcha", "kit-te-matcha-economico-menos-25-euros", "kit te matcha barato menos 25 euros", "Kits de Té Matcha Económicos por Menos de 25 €/\$", "Los mejores sets de iniciación accesibles en Amazon sin sacrificar bambú natural ni cerámica segura para empezar hoy mismo tu ritual en casa.", ["MatchaDNA Starter Kit", "BambooMN Set 4 piezas", "Buucup Set 5 piezas"]],
  ["product-type", "tazones-chawan-kits-matcha", "kit-te-matcha-artesanal-ceramica-japonesa", "kit te matcha artesanal ceramica japonesa", "Sets de Matcha de Cerámica Artesanal Tipo Mino y Raku", "Diferencias entre cerámica industrial esmaltada y chawanes de estética japonesa Mino-yaki o Raku con textura orgánica y alta retención de calor.", ["Artcome Ceremonial 7 piezas", "Aprika Life Artesanal", "Tealyra Gift Set"]],
  ["product-type", "espumadores-electricos-matcha", "espumadores-electricos-mano-usb-recargables", "espumador electrico recargable usb matcha", "Espumadores Eléctricos Recargables por USB-C para Matcha", "Olvídate de cambiar pilas AA cada mes: los mejores batidores recargables con varias velocidades (Subminimal NanoFoamer Lithium, Zulay USB-C, Bonsenkitchen).", ["Subminimal NanoFoamer Lithium", "Zulay Milk Boss USB-C", "Bonsenkitchen Recargable"]],
  ["product-type", "espumadores-electricos-matcha", "espumadores-leche-modo-frio-iced-matcha", "espumador espuma fria iced matcha latte", "Espumadores con Modo Espuma Fría para Iced Matcha Latte", "Cómo lograr cold foam densa de cafetería sobre hielo: comparativa de jarras y varillas con función fría (Aeroccino 4, Severin Spuma 700, Cecotec Spume 5000).", ["Nespresso Aeroccino 4", "Severin Spuma 700 Plus", "Cecotec Power Moca Spume 5000"]],
  ["product-type", "espumadores-electricos-matcha", "espumadores-para-leche-avena-almendra-barista", "espumador para leche de avena y almendra matcha", "Mejores Espumadores para Leche de Avena y Almendra", "Las bebidas vegetales requieren cizallamiento fino y temperatura controlada (<60 °C): qué espumadores crean crema estable sin cortarla.", ["Subminimal NanoFoamer Lithium", "Severin Spuma 700 Plus", "Nespresso Aeroccino 4"]],
  ["product-type", "espumadores-electricos-matcha", "botellas-shaker-cocteleras-matcha-frio", "botella shaker coctelera te matcha frio", "Botellas Shaker y Cocteleras para Matcha en Frío", "La solución de 15 segundos para preparar iced matcha en el gimnasio, coche u oficina sin electricidad ni batidor: modelos con rejilla anti-grumos en Amazon.", ["Matcha & CO Shaker", "BlenderBottle Strada Tritan", "Jade Leaf Matcha Shaker"]],
  ["product-type", "espumadores-electricos-matcha", "espumadores-economicos-pilas-menos-15-euros", "espumador electrico barato menos 15 euros matcha", "Espumadores Eléctricos para Matcha por Menos de 15 €/\$", "Modelos compactos a pilas con soporte incluido que rinden por encima de su precio (Zulay Milk Boss, PowerLix, Bodum Schiuma) para empezar sin gastar de más.", ["Zulay Kitchen Milk Boss", "PowerLix 19000 RPM", "Bodum Schiuma"]],
  ["product-type", "temperatura-conservacion-matcha", "hervidores-cuello-cisne-temperatura-regulable", "hervidor cuello de cisne temperatura regulable te", "Hervidores Cuello de Cisne con Control de Temperatura", "Por qué el vertido lento y el ajuste exacto a 75–80 °C mejoran la espuma del matcha: comparamos Fellow Stagg EKG, Cosori y Timemore Fish Smart.", ["Fellow Stagg EKG", "Cosori Gooseneck", "Timemore Fish Smart Kettle"]],
  ["product-type", "temperatura-conservacion-matcha", "hervidores-electricos-selector-70-80-grados", "hervidor electrico 70 80 grados te verde", "Hervidores Eléctricos Económicos con Selector 70–80 °C", "Opciones de gran capacidad (1.5–1.7 L) con botones de temperatura preajustada para té verde y matcha sin pagar el extra de un cuello de cisne barista.", ["Cosori Eléctrico Temperatura Variable", "Cecotec ThermoSense", "Russell Hobbs Attentiv"]],
  ["product-type", "temperatura-conservacion-matcha", "basculas-digitales-01g-para-pesar-matcha", "bascula digital 0.1g pesar te matcha", "Básculas Digitales de 0.1 g para Dosificar Té Matcha", "Mide 1.5 g, 2.0 g o 3.0 g exactos y controla tu costo real por taza: comparativa de básculas de bolsillo y barista (Timemore, Hario V60, Weightman).", ["Timemore Black Mirror Basic 2", "Hario V60 Drip Scale", "Weightman Pocket Scale 0.1g"]],
  ["product-type", "temperatura-conservacion-matcha", "botes-latas-hermeticas-opacas-conservar-matcha", "bote lata hermetica opaca conservar te matcha", "Botes y Latas Herméticas Opacas (Cha-ire / Natsume) Anti-UV", "Cómo proteger tu matcha en bolsa de la luz y el oxígeno tras abrirlo: analizamos Fellow Atmos al vacío, latas japonesas de doble tapa y tarros opacos.", ["Fellow Atmos Vacuum Canister", "Kotobuki Tea Caddy Doble Tapa", "Airscape Coffee & Tea Canister"]],
  ["product-type", "temperatura-conservacion-matcha", "filtros-jarras-agua-blanda-para-matcha", "jarra filtro agua blanda para te matcha", "Jarras Filtradoras de Agua para Mejorar el Sabor del Matcha", "La cal y el cloro arruinan el umami y apagan el color verde del matcha: analizamos filtros Brita Marella, Peak Water y ZeroWater para lograr agua ideal.", ["Brita Marella Maxtra Pro", "ZeroWater Jarra Filtradora", "BWT Magnesium Mineralizer"]],
  ["product-type", "temperatura-conservacion-matcha", "termometros-digitales-cocina-agua-matcha", "termometro digital agua te matcha", "Termómetros Digitales de Lectura Instantánea para Matcha", "La alternativa económica de menos de 15 €/$ a un hervidor PID para clavar los 75 °C en cualquier cazo o taza (ThermoPro TP03, Inkbird).", ["ThermoPro TP03H", "Inkbird IHT-1P", "Cosori Kettle"]],

  // === 14 BRAND GUIDES ===
  ["brand", "matcha-ceremonial-origenes", "marca-matcha-and-co-gamas-cual-elegir", "matcha and co opiniones gamas cual comprar", "Matcha & CO: Guía de Todas sus Gamas y Cuál Elegir", "Comparamos todo el catálogo de Matcha & CO en Amazon (Ceremonial 30 g y 80 g, Reserve, Colágeno, Sabores y Kits) para acertar con tu compra.", ["Matcha & CO Ceremonial", "Matcha & CO Reserve", "Matcha & CO Collagen", "Matcha & CO Kit"]],
  ["brand", "matcha-latte-culinario", "marca-naturalebio-te-matcha-gamas", "naturalebio te matcha opiniones gamas", "NaturaleBio Té Matcha: Formatos, Calidad y Cuál Elegir", "Desglosamos las presentaciones de NaturaleBio en Amazon España (30 g, 100 g y formatos ecológicos): origen japonés, frescura y costo por taza.", ["NaturaleBio 30g", "NaturaleBio 100g", "NaturaleBio Culinario"]],
  ["brand", "matcha-latte-culinario", "marca-matchaflix-te-matcha-catalogo", "matchaflix te matcha opiniones catalogo", "Matchaflix: Comparativa de Gamas, Sabores y Kits Amazon", "Analizamos el catálogo español de Matchaflix (Ceremonial Kagoshima, 100 g ahorro, sabores vainilla/coco/mango y kits de iniciación).", ["Matchaflix Ceremonial", "Matchaflix 100g", "Matchaflix Sabores", "Matchaflix Kit"]],
  ["brand", "matcha-ceremonial-origenes", "marca-ippodo-tea-guia-latas-matcha", "ippodo tea matcha guia latas cual elegir", "Ippodo Tea Co. (Kioto): Guía de Latas y Cuál Comprar", "Mapa completo de la casa centenaria Ippodo desde Ikuyo hasta Ummon pasando por Sayaka y Horai: perfiles umami, astringencia y precio por taza.", ["Ippodo Ikuyo", "Ippodo Sayaka", "Ippodo Horai", "Ippodo Ummon"]],
  ["brand", "matcha-ceremonial-origenes", "marca-jade-leaf-matcha-comparativa-grados", "jade leaf matcha opiniones cual elegir", "Jade Leaf Matcha: Ceremonial vs Teahouse vs Culinary", "Guía definitiva de la marca líder en ventas de Amazon.com: diferencias entre sus etiquetas verde, plata y culinaria, formatos y kits de inicio.", ["Jade Leaf Ceremonial", "Jade Leaf Teahouse", "Jade Leaf Culinary", "Jade Leaf Starter Set"]],
  ["brand", "matcha-ceremonial-origenes", "marca-naoki-matcha-comparativa-cosechas", "naoki matcha opiniones cosechas cual elegir", "Naoki Matcha: Guía de Blends y Cosechas de Uji y Kagoshima", "Comparamos Superior Blend, Chiran Harvest, Yame Fragrant y Uji First Spring de Naoki Matcha para elegir según tu paladar y presupuesto.", ["Naoki Superior Blend", "Naoki Chiran Harvest", "Naoki Yame Blend", "Naoki Uji First Spring"]],
  ["brand", "matcha-ceremonial-origenes", "marca-encha-matcha-ceremonial-latte-culinario", "encha matcha opiniones gamas cual comprar", "Encha Organic Matcha: Ceremonial vs Latte vs Culinario", "Analizamos la filosofía farm-direct orgánica de Encha en Uji y sus tres grados específicos para beber solo, con leche vegetal o en repostería.", ["Encha Ceremonial", "Encha Latte Grade", "Encha Culinary Grade"]],
  ["brand", "matcha-ceremonial-origenes", "marca-clearspring-matcha-organico-guia", "clearspring te matcha opiniones gamas", "Clearspring Matcha: Ceremonial vs Premium Organic", "Todo sobre la marca referente en herbolarios europeos Clearspring: certificación orgánica, frescura de Uji y diferencias entre sus latas de 30 g y 40 g.", ["Clearspring Ceremonial 30g", "Clearspring Premium 40g"]],
  ["brand", "matcha-ceremonial-origenes", "marca-marukyu-koyamaen-guia-matcha-uji", "marukyu koyamaen matcha guia modelos", "Marukyu Koyamaen: Guía de Aoarashi, Isuzu y Wako", "Cómo entender la escala tradicional de Marukyu Koyamaen (Uji, Kioto), diferencias de sabor entre sus latas principales y consejos para evitar falsificaciones.", ["Marukyu Koyamaen Aoarashi", "Marukyu Koyamaen Isuzu", "Marukyu Koyamaen Wako"]],
  ["brand", "matcha-latte-culinario", "marca-chamberlain-coffee-matcha-guia", "chamberlain coffee matcha opiniones gama", "Chamberlain Coffee Matcha: Análisis de Toda su Línea", "Revisamos el matcha original y las versiones aromatizadas de Emma Chamberlain en Amazon: origen real, perfil para latte dulce y relación calidad-precio.", ["Chamberlain Coffee Original Matcha", "Chamberlain Vanilla Matcha", "Chamberlain Mango Matcha"]],
  ["brand", "matcha-latte-culinario", "marca-vahdam-matcha-japones-guia", "vahdam matcha opiniones modelos", "Vahdam Teas Matcha: Puro vs Vainilla y Culinario", "Analizamos la incursión japonesa de Vahdam en Amazon con certificaciones Climate Neutral: frescura de envasado, precio y usos recomendados.", ["Vahdam Culinary Matcha", "Vahdam Vanilla Matcha"]],
  ["brand", "espumadores-electricos-matcha", "marca-subminimal-nanofoamer-modelos-guia", "subminimal nanofoamer modelos cual elegir", "Subminimal NanoFoamer: V2 vs Lithium vs PRO para Matcha", "Comparativa de toda la gama Subminimal para lograr microespuma sedosa estilo cafetería de especialidad en casa con leche de vaca o avena.", ["Subminimal NanoFoamer V2", "Subminimal NanoFoamer Lithium", "Subminimal NanoFoamer PRO"]],
  ["brand", "temperatura-conservacion-matcha", "marca-fellow-accesorios-te-matcha", "fellow stagg atmos carter para te matcha", "Ecosistema Fellow para Matcha: Stagg EKG, Atmos y Carter", "Analizamos los tres productos clave de Fellow en Amazon para amantes del té: precisión térmica PID, conservación al vacío y termo cerámico.", ["Fellow Stagg EKG", "Fellow Atmos Vacuum Canister", "Fellow Carter Move Mug"]],
  ["brand", "tazones-chawan-kits-matcha", "marcas-artcome-y-buucup-kits-matcha", "artcome y buucup kits matcha comparativa", "Artcome y Buucup: Los Kits Cerámicos Líderes en Amazon", "Guía de gamas de las dos marcas de menaje tradicional más vendidas en Amazon para elegir número de piezas, esmalte y chawan con o sin pico.", ["Artcome Set 7 piezas", "Buucup Set 5 piezas con Pico"]],

  // === 22 VS-COMPARISON (Direct head-to-head buying decisions) ===
  ["vs-comparison", "matcha-ceremonial-origenes", "matcha-and-co-vs-naturalebio", "matcha and co vs naturalebio", "Matcha & CO vs NaturaleBio: Comparativa y Cuál Comprar", "Duelo de los dos superventas de Amazon España: comparamos sabor, origen en Japón, color, formato 30 g vs 100 g y costo real por taza.", ["Matcha & CO Ceremonial", "NaturaleBio Ceremonial 100g"]],
  ["vs-comparison", "matcha-ceremonial-origenes", "matcha-and-co-vs-matchaflix", "matcha and co vs matchaflix", "Matcha & CO vs Matchaflix: Comparativa Real en Amazon", "Enfrentamos Uji (Matcha & CO) contra Kagoshima (Matchaflix): dulzor umami, kits de iniciación, opciones con sabores y precio por gramo.", ["Matcha & CO Ceremonial", "Matchaflix Ceremonial"]],
  ["vs-comparison", "matcha-latte-culinario", "naturalebio-vs-matchaflix", "naturalebio vs matchaflix", "NaturaleBio vs Matchaflix 100 g: ¿Cuál Rinde Mejor?", "Comparativa cara a cara de los formatos ahorro de 100 g más buscados en España: calidad del cierre, sabor en leche vegetal y costo por ración.", ["NaturaleBio 100g", "Matchaflix 100g"]],
  ["vs-comparison", "matcha-ceremonial-origenes", "ippodo-tea-vs-marukyu-koyamaen", "ippodo vs marukyu koyamaen matcha", "Ippodo Tea vs Marukyu Koyamaen: Duelo de Casas de Kioto", "Enfrentamos a las dos leyendas centenarias de Kioto y Uji (Sayaka vs Isuzu / Ummon vs Wako): umami, cremosidad y disponibilidad en Amazon.", ["Ippodo Tea Sayaka", "Marukyu Koyamaen Isuzu"]],
  ["vs-comparison", "matcha-ceremonial-origenes", "ippodo-ikuyo-vs-ippodo-sayaka", "ippodo ikuyo vs sayaka", "Ippodo Ikuyo vs Ippodo Sayaka: Diferencias y Cuál Elegir", "¿Compensa pagar el salto de Ikuyo a Sayaka? Comparamos intensidad, dulzor, rendimiento en matcha latte vs usucha y costo por taza de 2 g.", ["Ippodo Ikuyo", "Ippodo Sayaka"]],
  ["vs-comparison", "matcha-ceremonial-origenes", "jade-leaf-matcha-vs-naoki-matcha", "jade leaf vs naoki matcha", "Jade Leaf vs Naoki Matcha: Comparativa Ceremonial Amazon", "El gran duelo de Amazon.com: comparamos Jade Leaf Ceremonial contra Naoki Superior Blend en origen Uji, amargor, espuma y relación calidad-precio.", ["Jade Leaf Ceremonial", "Naoki Superior Ceremonial Blend"]],
  ["vs-comparison", "matcha-ceremonial-origenes", "naoki-matcha-vs-encha-matcha", "naoki matcha vs encha", "Naoki Matcha vs Encha Organic: ¿Cuál Comprar en Amazon?", "Enfrentamos la versatilidad de Uji de Naoki frente a la trazabilidad 100% orgánica de granja de Encha: sabor, frescura y costo por taza.", ["Naoki Superior Blend", "Encha Ceremonial Organic"]],
  ["vs-comparison", "matcha-latte-culinario", "jade-leaf-vs-chamberlain-coffee-matcha", "jade leaf vs chamberlain coffee matcha", "Jade Leaf vs Chamberlain Coffee Matcha: ¿Cuál Vale Más?", "Comparamos el líder de ventas tradicional frente al matcha viral de Emma Chamberlain: precio por gramo, transparencia de origen y sabor en iced latte.", ["Jade Leaf Matcha", "Chamberlain Coffee Matcha"]],
  ["vs-comparison", "matcha-ceremonial-origenes", "clearspring-vs-biotona-matcha-bio", "clearspring vs biotona matcha", "Clearspring vs Biotona Matcha Bio: Comparativa Ecológica", "Duelo de dos referentes de herbolario en Europa y Amazon: lata de 30–40 g vs bolsa de 80 g, grado ceremonial vs superfood y perfil en taza.", ["Clearspring Ceremonial", "Biotona Bio Matcha 80g"]],
  ["vs-comparison", "matcha-latte-culinario", "matcha-and-co-collagen-vs-vital-proteins", "matcha and co colageno vs vital proteins", "Matcha & CO Colágeno vs Vital Proteins Matcha Collagen", "Comparamos gramos de colágeno por dosis, origen de péptidos, magnesio añadido, solubilidad y coste mensual de los dos líderes en Amazon.", ["Matcha & CO Matcha Collagen", "Vital Proteins Matcha Collagen"]],
  ["vs-comparison", "batidores-chasen-bambu", "chasen-100-puntas-vs-80-puntas", "chasen 100 puntas vs 80 puntas", "Chasen de 100 Puntas vs 80 Puntas: Cuál Comprar", "Comparativa técnica de densidad de microespuma, velocidad de batido y durabilidad de las hebras para elegir el chasen perfecto según tu nivel.", ["Matcha & CO Chasen 100 puntas", "Jade Leaf Chasen 80 puntas"]],
  ["vs-comparison", "batidores-chasen-bambu", "batidor-bambu-chasen-vs-espumador-electrico-matcha", "batidor bambu chasen vs espumador electrico", "Batidor de Bambú Chasen vs Espumador Eléctrico: ¿Cuál Elegir?", "Comparamos textura de espuma, sabor, rapidez en mañanas ocupadas, limpieza y coste a largo plazo entre el chasen tradicional y un espumador eléctrico.", ["BambooMN Chasen 100 puntas", "Zulay Kitchen Milk Boss", "Subminimal NanoFoamer"]],
  ["vs-comparison", "batidores-chasen-bambu", "chasen-bambu-natural-vs-chasen-resina", "chasen bambu vs chasen resina plastico", "Chasen de Bambú Natural vs Chasen de Resina Desmontable", "Enfrentamos autenticidad y suavidad del bambú frente a la higiene, durabilidad y aptitud para lavavajillas del chasen japonés de polipropileno.", ["BambooMN Chasen 100 puntas", "Chasen Resina PP Desmontable"]],
  ["vs-comparison", "espumadores-electricos-matcha", "subminimal-nanofoamer-vs-zulay-milk-boss", "subminimal nanofoamer vs zulay milk boss", "Subminimal NanoFoamer vs Zulay Milk Boss: ¿Vale la Diferencia?", "Comparativa entre el espumador de microespuma con mallas NanoScreen y el batidor económico superventas de espiral metálica para matcha lattes.", ["Subminimal NanoFoamer Lithium", "Zulay Kitchen Milk Boss"]],
  ["vs-comparison", "espumadores-electricos-matcha", "zulay-milk-boss-vs-powerlix-espumador", "zulay milk boss vs powerlix", "Zulay Milk Boss vs PowerLix 19.000 RPM: Duelo en Amazon", "Enfrentamos los dos espumadores de mano económicos más vendidos: potencia real, vibración del eje, consumo de pilas y soporte incluido.", ["Zulay Kitchen Milk Boss", "PowerLix 19000 RPM"]],
  ["vs-comparison", "espumadores-electricos-matcha", "nespresso-aeroccino-4-vs-severin-spuma-700", "aeroccino 4 vs severin spuma 700", "Nespresso Aeroccino 4 vs Severin Spuma 700 Plus para Matcha", "Comparativa de jarras automáticas de gama alta: tamaño compacto y facilidad de limpieza frente a inducción, control exacto de grados y mayor capacidad.", ["Nespresso Aeroccino 4", "Severin Spuma 700 Plus"]],
  ["vs-comparison", "tazones-chawan-kits-matcha", "chawan-tradicional-vs-chawan-pico-vertedor", "chawan tradicional vs chawan con pico katakuchi", "Chawan Tradicional vs Chawan con Pico Vertedor (Katakuchi)", "¿Mejor beber directo del cuenco o verter sobre hielo y leche? Comparamos estética ceremonial, ergonomía y derrames entre ambos formatos.", ["Artcome Chawan Tradicional", "Buucup Chawan con Pico"]],
  ["vs-comparison", "tazones-chawan-kits-matcha", "chawan-ceramica-vs-cuenco-vidrio-matcha", "chawan ceramica vs vidrio matcha", "Chawan de Cerámica vs Cuenco de Vidrio para Matcha", "Retención de calor a 75 °C, visibilidad de grumos, resistencia a golpes y agarre térmico: cuál te conviene comprar en Amazon según tu rutina.", ["Buucup Chawan Cerámica", "Jade Leaf Modern Glass Bowl"]],
  ["vs-comparison", "tazones-chawan-kits-matcha", "kit-matcha-artcome-vs-kit-matcha-buucup", "kit matcha artcome vs buucup", "Kit Matcha Artcome 7 Piezas vs Buucup 5 Piezas: Comparativa", "Enfrentamos los dos kits más populares de Amazon: accesorios incluidos (tamiz y paño vs minimalismo), acabado cerámico y relación calidad-precio.", ["Artcome Matcha Set 7 piezas", "Buucup Matcha Whisk Set 5 piezas"]],
  ["vs-comparison", "temperatura-conservacion-matcha", "fellow-stagg-ekg-vs-cosori-cuello-cisne", "fellow stagg ekg vs cosori cuello de cisne", "Fellow Stagg EKG vs Cosori Cuello de Cisne (80 °C)", "Comparativa entre el hervidor barista de diseño con PID grado a grado y el superventas económico de Cosori con botón de 80 °C para té verde y matcha.", ["Fellow Stagg EKG", "Cosori Gooseneck Control Temperatura"]],
  ["vs-comparison", "temperatura-conservacion-matcha", "timemore-black-mirror-vs-hario-v60-scale", "timemore black mirror vs hario v60 scale", "Timemore Black Mirror vs Hario V60 Scale para Pesar Matcha", "Velocidad de respuesta al añadir 0.1 g, carga USB-C frente a pilas AAA y superficie impermeable: qué báscula de precisión compensa más.", ["Timemore Black Mirror Basic 2", "Hario V60 Drip Scale"]],
  ["vs-comparison", "matcha-latte-culinario", "lata-matcha-30g-vs-bolsa-100g-cual-compensa", "lata matcha 30g vs bolsa 100g", "Lata de Matcha 30 g vs Bolsa de 100 g: ¿Cuál Compensa?", "Análisis numérico de precio por taza vs velocidad de oxidación tras abrir el envase, con tabla de duración según tazas diarias y recomendación de compra.", ["Matcha & CO 30g", "NaturaleBio 100g", "Fellow Atmos Vacuum Canister"]],
];

// ---------------------------------------------------------------------------
// 180 INFORMATIONAL ARTICLES (Google Trends Driven · 0 Images · Zero Overlap)
// ---------------------------------------------------------------------------
const INFORMATIONAL_RAW = [
  // === CLUSTER 7: RECETAS VIRALES, BEBIDAS FRÍAS Y REPOSTERÍA (48) ===
  ["recetas-bebidas-reposteria-matcha", "como-hacer-matcha-latte-caliente-cremoso", "como hacer matcha latte caliente", "Cómo Hacer Matcha Latte Caliente Cremoso Estilo Cafetería", "Receta paso a paso con gramos exactos (2–3 g), temperatura del agua a 75 °C y técnica de espuma de leche para un matcha latte sin grumos ni amargor."],
  ["recetas-bebidas-reposteria-matcha", "receta-iced-matcha-latte-en-capas", "receta iced matcha latte en capas", "Iced Matcha Latte en Capas: Secreto de Densidad y Receta", "Aprende cómo lograr el efecto degradado perfecto en vaso con hielo usando leche fría, sirope ligero y un shot concentrado de matcha a 75 °C."],
  ["recetas-bebidas-reposteria-matcha", "receta-strawberry-matcha-latte-viral", "strawberry matcha latte receta", "Strawberry Matcha Latte Viral: Receta Casera de 3 Capas", "Prepara en 5 minutos el Strawberry Matcha Latte tendencia en TikTok con puré natural de fresas frescas, leche vegetal fría y matcha ceremonial."],
  ["recetas-bebidas-reposteria-matcha", "receta-blueberry-matcha-latte-casero", "blueberry matcha latte receta", "Blueberry Matcha Latte: Compota de Arándanos y Capas", "Receta equilibrada de matcha helado con arándanos macerados y toque cítrico: proporciones para que la fruta no opaque el umami del té verde."],
  ["recetas-bebidas-reposteria-matcha", "receta-mango-matcha-latte-helado", "mango matcha latte receta", "Mango Matcha Latte Helado: Receta Tropical en Capas", "Combina puré de mango maduro, leche de coco o avena y shot de matcha frío en una bebida refrescante de cafetería sin siropes artificiales."],
  ["recetas-bebidas-reposteria-matcha", "dirty-matcha-latte-proporciones-espresso", "dirty matcha latte receta", "Dirty Matcha Latte: Proporciones Exactas con Espresso", "Cómo equilibrar un shot de café espresso con té matcha japonés en capas sin que el sabor quede terroso ni excesivamente ácido."],
  ["recetas-bebidas-reposteria-matcha", "vanilla-cold-foam-matcha-latte-receta", "vanilla cold foam matcha latte", "Vanilla Cold Foam Matcha Latte: Espuma Fría de Vainilla", "Truco de cafetería para batir espuma fría dulce de vainilla estable sobre un iced matcha latte con crema, leche entera o versión proteica."],
  ["recetas-bebidas-reposteria-matcha", "coconut-cloud-matcha-agua-coco", "coconut cloud matcha receta", "Coconut Cloud Matcha: Agua de Coco y Nube de Crema", "La bebida viral más ligera del verano: agua de coco bien fría coronada con una nube aireada de crema de coco y matcha batido."],
  ["recetas-bebidas-reposteria-matcha", "matcha-tonic-con-limon-yuzu", "matcha tonic receta", "Matcha Tonic Refrescante con Limón y Yuzu: Receta", "Alternativa sin alcohol al espresso tonic: cómo verter el matcha concentrado suavemente sobre agua tónica con hielo sin perder la burbuja."],
  ["recetas-bebidas-reposteria-matcha", "limonada-de-matcha-fria-receta", "limonada de matcha receta", "Limonada de Matcha Fría (Matcha Lemonade): Receta Rápida", "Bebida isotónica y antioxidante con zumo de limón recién exprimido, agua fría y matcha batido: proporciones exactas de dulzor y acidez."],
  ["recetas-bebidas-reposteria-matcha", "mejor-leche-vegetal-para-matcha-latte", "mejor leche para matcha latte avena almendra", "Mejor Leche para Matcha Latte: Avena, Almendra, Coco o Vaca", "Comparamos cómo espuma cada leche, qué marca realza el umami del matcha y por qué la proteína caseína de la leche de vaca puede reducir catequinas."],
  ["recetas-bebidas-reposteria-matcha", "matcha-affogato-helado-vainilla", "matcha affogato receta", "Matcha Affogato con Helado de Vainilla: Postre en 2 Minutos", "Versión japonesa del clásico affogato italiano vertiendo un koicha espeso caliente de 3 g sobre una bola fría de helado artesanal de vainilla."],
  ["recetas-bebidas-reposteria-matcha", "white-chocolate-matcha-latte-caliente", "white chocolate matcha latte receta", "White Chocolate Matcha Latte: Receta Cremosa de Invierno", "Cómo fundir chocolate blanco real con manteca de cacao dentro de tu matcha latte para lograr una bebida dulce, sedosa y sin empalagar."],
  ["recetas-bebidas-reposteria-matcha", "matcha-frappe-casero-sin-azucar", "matcha frappe receta casera", "Matcha Frappé Casero Cremoso (Estilo Starbucks Mejorado)", "Prepara un frappé helado de té matcha con textura de granizado fino sin jarabes ultraprocesados, controlando calorías y cantidad real de matcha."],
  ["recetas-bebidas-reposteria-matcha", "pistachio-cream-matcha-latte-receta", "pistachio matcha latte receta", "Pistachio Cream Matcha Latte: Crema de Pistacho y Matcha", "La combinación gourmet en tendencia: crema pura de pistacho tostado con espuma fría y matcha japonés de primera cosecha."],
  ["recetas-bebidas-reposteria-matcha", "iced-salted-maple-matcha-latte", "salted maple matcha latte receta", "Salted Maple Matcha Latte: Sirope de Arce y Sal en Escamas", "Por qué una pizca de sal marina en escamas potencia el dulzor natural del sirope de arce y elimina cualquier nota astringente del matcha."],
  ["recetas-bebidas-reposteria-matcha", "lavender-matcha-latte-receta-floral", "lavender matcha latte receta", "Lavender Matcha Latte: Sirope Casero de Lavanda y Matcha", "Aprende a infusionar flores de lavanda culinaria en la proporción exacta para no invadir el aroma fresco del té verde japonés."],
  ["recetas-bebidas-reposteria-matcha", "rose-cardamom-matcha-latte-especiado", "rose matcha latte receta", "Rose & Cardamom Matcha Latte: Infusión Floral Especiada", "Receta aromática de matcha latte con agua de rosas alimentaria y cardamomo recién molido, ideal caliente o sobre hielo."],
  ["recetas-bebidas-reposteria-matcha", "banana-cream-matcha-latte-viral", "banana cream matcha latte receta", "Banana Cream Matcha Latte: Espuma de Plátano y Matcha", "Cómo preparar la espuma fría de plátano maduro tendencia en cafeterías de especialidad para coronar tu iced matcha latte."],
  ["recetas-bebidas-reposteria-matcha", "protein-matcha-latte-batido-proteina", "protein matcha latte receta", "Protein Matcha Latte: Cómo Mezclar Proteína Whey o Vegana", "Evita que la proteína se corte o haga grumos con agua caliente: orden correcto de mezclado para conseguir 25 g de proteína y energía sostenida."],
  ["recetas-bebidas-reposteria-matcha", "galletas-matcha-chocolate-blanco-levain", "galletas de matcha y chocolate blanco receta", "Galletas de Matcha y Chocolate Blanco Estilo Levain", "Receta de cookies gruesas, crujientes por fuera y tiernas por dentro con grado culinario y truco de temperatura de horno para mantener el color verde."],
  ["recetas-bebidas-reposteria-matcha", "tarta-queso-vasca-matcha-cremosa", "tarta de queso de matcha receta", "Tarta de Queso Vasca de Té Matcha (Basque Cheesecake)", "Cómo lograr un centro fundente y vibrante de matcha en la tarta de queso al horno sin que el calor de 210 °C oxide el polvo."],
  ["recetas-bebidas-reposteria-matcha", "tiramisu-de-te-matcha-japones-sin-cafe", "tiramisu de matcha receta", "Tiramisú de Té Matcha Japonés sin Café: Receta Auténtica", "Sustituye el café por un baño aromático de matcha usucha, crema suave de mascarpone y espolvoreado final de matcha tamizado al servir."],
  ["recetas-bebidas-reposteria-matcha", "mille-crepes-de-matcha-tarta-mil-hojas", "tarta mille crepes de matcha receta", "Tarta Mille Crêpes de Matcha: 20 Capas Finas Paso a Paso", "Guía completa para hacer crepes ultrafinos de matcha sin rasgarse, montados con crema diplomática ligera estilo Lady M."],
  ["recetas-bebidas-reposteria-matcha", "bizcocho-japones-castella-matcha", "bizcocho japones castella matcha receta", "Bizcocho Esponjoso Japonés Castella (Kasutera) de Matcha", "Técnica al baño maría y merengue estable para hornear un bizcocho nube tembloroso con sabor equilibrado a té matcha."],
  ["recetas-bebidas-reposteria-matcha", "blondies-matcha-chocolate-blanco-receta", "blondies de matcha receta", "Blondies de Matcha y Chocolate Blanco: Textura Fudgy", "La versión verde del brownie clásico con mantequilla tostada (beurre noisette) que multiplica las notas de avellana del matcha culinario."],
  ["recetas-bebidas-reposteria-matcha", "mochi-daifuku-crema-te-matcha", "mochi de matcha receta casera", "Mochi Daifuku Relleno de Crema de Matcha en Microondas", "Prepara auténtica masa elástica de arroz glutinoso (shiratamako) en 5 minutos rellena de ganache montada o helado de matcha."],
  ["recetas-bebidas-reposteria-matcha", "tortitas-japonesas-souffle-matcha", "tortitas japonesas souffle matcha receta", "Tortitas Japonesas Soufflé de Matcha: Altas y Esponjosas", "Truco del merengue firme con cremor tártaro y cocción tapada con vapor de agua para lograr pancakes japoneses de 4 cm de altura."],
  ["recetas-bebidas-reposteria-matcha", "overnight-oats-avena-nocturna-matcha", "overnight oats de matcha receta", "Overnight Oats de Matcha: Desayuno Listo en 5 Minutos", "Avena nocturna cremosa con semillas de chía, yogur griego y matcha tamizado para desayunar fibra, proteína y L-teanina sin prisas."],
  ["recetas-bebidas-reposteria-matcha", "pudin-de-chia-con-matcha-leche-coco", "pudin de chia con matcha receta", "Pudin de Chía con Té Matcha y Leche de Coco", "Proporción exacta de semillas de chía por líquido y cómo disolver el matcha previamente para un pudin verde homogéneo sin motas secas."],
  ["recetas-bebidas-reposteria-matcha", "matcha-bowl-yogur-griego-desayuno", "matcha bowl desayuno receta", "Matcha Bowl con Yogur Griego, Granola y Fruta Fresca", "El desayuno viral saludable en 3 minutos: cómo integrar el matcha en yogur griego espeso sin grumos y mejores toppings energéticos."],
  ["recetas-bebidas-reposteria-matcha", "smoothie-verde-matcha-platano-espinaca", "smoothie de matcha receta", "Smoothie Energético de Matcha, Plátano Congelado y Espinaca", "Batido cremoso de desayuno o post-entreno con grasas saludables de aguacate o crema de almendra que equilibran el sabor herbal."],
  ["recetas-bebidas-reposteria-matcha", "helado-casero-te-matcha-japones", "helado de te matcha casero receta", "Helado Casero de Té Matcha Japonés (Con y Sin Heladera)", "Dos métodos probados (base crema inglesa y versión rápida de 3 ingredientes) para conseguir un helado verde vibrante y nada cristalizado."],
  ["recetas-bebidas-reposteria-matcha", "trufas-nama-chocolate-matcha-japones", "nama chocolate matcha receta", "Trufas Nama Chocolate de Matcha (Estilo Royce Japón)", "Solo 4 ingredientes (chocolate blanco, nata, mantequilla y matcha) para crear los famosos cubos fundentes de chocolate japonés en casa."],
  ["recetas-bebidas-reposteria-matcha", "rollito-suizo-matcha-swiss-roll", "matcha swiss roll receta", "Rollito Suizo de Matcha (Matcha Swiss Roll) con Nata", "Plancheta de bizcocho flexible que no se agrieta al enrollar, rellena de crema chantilly fresca y judía roja dulce opcional (anko)."],
  ["recetas-bebidas-reposteria-matcha", "donuts-horneados-glaseado-matcha", "donuts de matcha receta", "Donuts Horneados Esponjosos con Glaseado Verde de Matcha", "Receta sin fritura con glaseado brillante de azúcar glas y matcha tamizado que seca firme para transportar o regalar."],
  ["recetas-bebidas-reposteria-matcha", "muffins-magdalenas-matcha-limon", "magdalenas muffins de matcha receta", "Muffins de Té Matcha y Ralladura de Limón con Copete Alto", "El contraste cítrico que ilumina el té verde en repostería: técnica de reposo en frío de la masa para lograr copetes de pastelería."],
  ["recetas-bebidas-reposteria-matcha", "granola-casera-te-matcha-almendras", "granola de te matcha receta", "Granola Casera Crujiente de Matcha, Almendras y Coco", "Cómo añadir el matcha al final del horneado a baja temperatura para que tu granola mantenga un verde brillante y cero sabor quemado."],
  ["recetas-bebidas-reposteria-matcha", "bolitas-energeticas-matcha-datiles-sin-horno", "energy balls bolitas de matcha receta", "Bolitas Energéticas de Matcha, Dátiles y Anacardos sin Horno", "Snack saludable listo en 10 minutos con procesador de alimentos, ideal para media tarde o antes de entrenar."],
  ["recetas-bebidas-reposteria-matcha", "panna-cotta-leche-coco-te-matcha", "panna cotta de matcha receta", "Panna Cotta Sedosa de Matcha y Leche de Coco (Sin Lactosa)", "Postre ligero con agar-agar o gelatina tradicional en dos capas blancas y verdes perfecto para cenas especiales."],
  ["recetas-bebidas-reposteria-matcha", "gofres-crujientes-te-matcha-receta", "gofres waffles de matcha receta", "Gofres Crujientes de Té Matcha por Fuera y Tiernos por Dentro", "Proporción de almidón de maíz y matcha culinario para preparar waffles verdes irresistibles acompañados de fruta fresca."],
  ["recetas-bebidas-reposteria-matcha", "financiers-franceses-matcha-almendra", "financiers de matcha receta", "Financiers de Matcha y Harina de Almendra con Mantequilla Tostada", "Pastelería franco-japonesa en bocados intensos de almendra, claras montadas y té verde de alta pastelería."],
  ["recetas-bebidas-reposteria-matcha", "macarons-de-matcha-ganache-chocolate-blanco", "macarons de matcha receta", "Macarons de Té Matcha con Ganache de Chocolate Blanco", "Cómo incorporar matcha tamizado al tant pour tant de almendra sin alterar el punto de macaronage ni secar las conchas."],
  ["recetas-bebidas-reposteria-matcha", "pan-brioche-shokupan-marmolado-matcha", "pan shokupan marmolado matcha receta", "Pan Japonés Shokupan Marmolado de Matcha (Método Tangzhong)", "Miga ultraligera tipo algodón con espiral verde natural gracias al prefermento cocido Tangzhong."],
  ["recetas-bebidas-reposteria-matcha", "sal-de-matcha-matcha-jio-cocina-salada", "sal de matcha receta matcha jio", "Sal de Matcha (Matcha-jio): Qué Es y Cómo Usarla en Cocina", "El condimento tradicional japonés de sal marina en escamas y matcha para acompañar tempura crujiente, pescados blancos y verduras asadas."],
  ["recetas-bebidas-reposteria-matcha", "sirope-casero-vainilla-miel-para-matcha", "sirope casero para matcha latte", "Siropes Caseros para Matcha Latte (Vainilla, Miel y Dátiles)", "Tres endulzantes líquidos naturales que se disuelven al instante incluso en bebidas con hielo sin enmascarar el carácter del té japonés."],
  ["recetas-bebidas-reposteria-matcha", "hojicha-latte-receta-y-diferencia-matcha", "hojicha latte receta diferencia matcha", "Hojicha Latte: Qué Es, Receta y Diferencias con el Matcha", "Descubre el té verde japonés tostado en polvo bajo en cafeína, ideal para la tarde-noche con notas de caramelo y cacao."],
  ["recetas-bebidas-reposteria-matcha", "que-endulzante-usar-en-te-matcha", "mejor endulzante para te matcha", "Qué Endulzante Combina Mejor con el Té Matcha sin Taparlo", "Comparamos miel cruda, sirope de arce, azúcar de coco, agave, eritritol y stevia según su impacto en el aroma umami y la solubilidad en frío."],

  // === CLUSTER 1: VARIEDADES, ORÍGENES, CULTIVARES Y CALIDAD (24) ===
  ["matcha-ceremonial-origenes", "que-es-el-te-matcha-como-se-produce", "que es el te matcha japones", "Qué Es el Té Matcha Japonés y Cómo Se Produce Paso a Paso", "Del cultivo en sombra al molino de granito: guía completa para entender por qué el auténtico matcha se consume entero y difiere del té verde común."],
  ["matcha-ceremonial-origenes", "diferencia-matcha-ceremonial-premium-culinario", "diferencia matcha ceremonial y culinario", "Matcha Ceremonial vs Premium vs Culinario: Diferencias Reales", "Aprende a distinguir los grados por cosecha, color, sabor y uso en taza, y por qué la palabra 'ceremonial' no es una norma legal en Japón."],
  ["matcha-ceremonial-origenes", "regiones-te-matcha-japon-uji-kagoshima-nishio", "regiones te matcha japon uji kagoshima nishio", "Regiones del Té Matcha en Japón: Uji, Kagoshima, Nishio y Yame", "Mapa sensorial de las principales zonas productoras japonesas: suelo volcánico, niebla fluvial, perfil de sabor y qué esperar de cada origen."],
  ["matcha-ceremonial-origenes", "cultivares-te-matcha-okumidori-samidori-yabukita", "cultivares te matcha okumidori samidori yabukita", "Cultivares de Matcha: Okumidori, Samidori, Yabukita y Gokou", "Igual que las uvas en el vino, cada cultivar japonés define el umami, la cremosidad y el color verde: guía práctica para leer etiquetas."],
  ["matcha-ceremonial-origenes", "cultivo-en-sombra-kabuse-clorofila-l-teanina", "cultivo en sombra matcha kabuse", "Cultivo en Sombra (Kabuse): Cómo Multiplica la L-Teanina", "La bioquímica detrás de cubrir las plantaciones 20–30 días antes de la cosecha para frenar la conversión de aminoácidos en catequinas amargas."],
  ["matcha-ceremonial-origenes", "que-es-el-tencha-molienda-piedra-ishiusu", "que es tencha molienda piedra ishiusu", "Qué Es el Tencha y Por Qué Se Muele en Piedra de Granito", "De la hoja sin nervios al polvo de 5–10 micras: diferencias entre molinos de granito Ishiusu (30–40 g/hora) y molinos industriales de bolas."],
  ["matcha-ceremonial-origenes", "cosechas-matcha-ichibancha-nibancha-sanbancha", "cosechas te matcha ichibancha nibancha", "Ichibancha vs Nibancha y Sanbancha: Las Cosechas del Matcha", "Por qué los brotes de primavera de abril-mayo concentran el máximo dulzor umami mientras las cosechas de verano sirven para repostería."],
  ["matcha-ceremonial-origenes", "como-saber-si-un-te-matcha-es-de-buena-calidad", "como saber si el te matcha es bueno", "Cómo Saber si un Té Matcha Es Auténtico y de Alta Calidad", "Las 5 pruebas caseras infalibles: color verde jade eléctrico, prueba del trazo en papel blanco, aroma dulce, textura talco y espuma fina."],
  ["matcha-ceremonial-origenes", "diferencia-matcha-japones-vs-te-verde-chino", "diferencia matcha japones y chino", "Matcha Japonés vs Té Verde en Polvo Chino: Diferencias Clave", "Vaporizado vs tostado en sartén, cultivo en sombra, tono verde oliva amarillento y controles de pureza: cómo evitar imitaciones baratas."],
  ["matcha-ceremonial-origenes", "matcha-vs-sencha-en-polvo-funmatsucha", "diferencia matcha y sencha en polvo", "Té Matcha vs Té Verde Molido (Funmatsucha / Konacha)", "Por qué triturar hojas de té verde normal no produce matcha: diferencias en sabor, astringencia, textura arenosa y valor nutricional."],
  ["matcha-ceremonial-origenes", "matcha-organico-vs-convencional-sabor", "matcha organico vs convencional", "Matcha Orgánico (JAS/EU Bio) vs Convencional Japonés", "Mito y realidad sobre el sabor umami en el matcha ecológico frente a cultivos tradicionales de Kioto y qué certificaciones son fiables."],
  ["matcha-ceremonial-origenes", "que-significa-umami-en-el-te-matcha", "que es sabor umami en te matcha", "Qué Es el Sabor Umami en el Té Matcha y Cómo Percibirlo", "Guía de cata sensorial para identificar notas dulces marinas, de crema, frutos secos y brotes tiernos frente a la astringencia."],
  ["matcha-ceremonial-origenes", "que-es-matcha-single-origin-vs-blend", "matcha single origin vs blend", "Matcha Single Cultivar (Monovarietal) vs Blend: Diferencias", "Por qué casas como Ippodo mezclan varios cultivares para lograr estabilidad año tras año y cuándo conviene probar un single cultivar."],
  ["matcha-ceremonial-origenes", "matcha-uji-vs-kagoshima-diferencias-sabor", "matcha uji vs kagoshima diferencias", "Matcha de Uji vs Matcha de Kagoshima: Comparativa Sensorial", "Tradición de Kioto frente a liderazgo ecológico volcánico del sur de Japón: cuál encaja mejor en usucha puro y cuál en lattes."],
  ["matcha-ceremonial-origenes", "que-es-el-genmaicha-con-matcha-iri", "que es matcha iri genmaicha", "Matcha-iri Genmaicha: El Té Verde con Arroz Tostado y Matcha", "Qué aporta recubrir hojas de Sencha y arroz inflado con polvo de matcha, cómo infusionarlo a 80 °C y por qué encanta a principiantes."],
  ["matcha-ceremonial-origenes", "matcha-vs-gyokuro-diferencias-te-sombra", "diferencia matcha y gyokuro", "Matcha vs Gyokuro: Los Dos Reyes Japoneses del Cultivo en Sombra", "Comparativa entre el té de hoja entera infusionado a 50–60 °C y el polvo de tencha batido: cafeína, L-teanina y perfil en boca."],
  ["matcha-ceremonial-origenes", "historia-ceremonia-te-japones-chanoyu", "historia ceremonia del te japones matcha", "Historia del Té Matcha y la Ceremonia Japonesa (Chanoyu)", "Desde los monjes zen y Eisai hasta Sen no Rikyū y los cuatro principios Wa, Kei, Sei, Jaku que inspiran el ritual moderno."],
  ["matcha-ceremonial-origenes", "por-que-es-caro-el-te-matcha-ceremonial", "por que es caro el te matcha ceremonial", "Por Qué Es Caro el Auténtico Té Matcha Ceremonial de Japón", "Desglose real del coste de producción: mano de obra en cosecha manual, sombreado, rendimiento de 40 g por hora en piedra y flete aéreo."],
  ["matcha-ceremonial-origenes", "como-leer-etiqueta-te-matcha-evitar-enganos", "como leer etiqueta te matcha", "Cómo Leer la Etiqueta de un Té Matcha y Detectar Engaños", "Las 6 señales de alerta en envases comerciales (envases transparentes, sin región japonesa, color apagado o 'grado ceremonial' sin cosecha)."],
  ["matcha-ceremonial-origenes", "que-es-el-koicha-te-matcha-espeso", "que es koicha te matcha espeso", "Qué Es el Koicha: El Té Matcha Espeso de Ceremonia Formal", "Proporción 4 g por 35 ml, técnica de amasado lento sin espuma y por qué solo los grados ceremoniales más altos toleran esta preparación."],
  ["matcha-ceremonial-origenes", "que-es-el-usucha-te-matcha-tradicional", "que es usucha te matcha tradicional", "Qué Es el Usucha: El Té Matcha Ligero con Espuma de Diario", "Ratio clásico de 2 g en 70 ml de agua a 75–80 °C, diferencias entre estilo Urasenke (mucha espuma) y Omotesenke (espuma fina)."],
  ["matcha-ceremonial-origenes", "color-del-te-matcha-verde-jade-vs-amarillento", "color te matcha verde jade vs amarillento", "Color del Té Matcha: Qué Indica el Verde Jade vs Amarillento", "Guía visual y técnica para diagnosticar frescura, porcentaje de clorofila, cosecha tardía o daño térmico solo observando el polvo."],
  ["matcha-ceremonial-origenes", "te-matcha-azul-rosa-morado-son-matcha", "matcha azul rosa morado que son", "Matcha Azul, Rosa y Morado: ¿Son Realmente Té Matcha?", "Aclaramos qué contienen el blue matcha (flor de guisante mariposa), pink matcha (pitaya/remolacha) y purple matcha (ube) y sus diferencias reales."],
  ["matcha-ceremonial-origenes", "que-es-la-granulometria-micras-te-matcha", "granulometria micras te matcha", "Granulometría del Matcha (5–10 Micras): Por Qué Importa", "Cómo el tamaño microscópico de la partícula determina si el matcha queda suspendido en espuma sedosa o decanta arenoso en el fondo."],

  // === CLUSTER 2: LATTE, DOSIS, ECONOMÍA Y RENDIMIENTO (18) ===
  ["matcha-latte-culinario", "cuanto-cuesta-tomar-matcha-en-casa-vs-cafeteria", "cuanto cuesta tomar matcha en casa", "Cuánto Cuesta Tomar Té Matcha en Casa vs Cafetería al Año", "Cálculo desglosado con formatos de 30 g, 80 g y 100 g: ahorra entre 900 y 1.400 €/$ al año preparando tu matcha latte con mejor calidad."],
  ["matcha-latte-culinario", "cuantas-tazas-rinde-lata-30g-50g-100g-matcha", "cuantas tazas rinde 30g 100g te matcha", "Cuántas Tazas Rinde un Envase de 30 g, 40 g, 80 g y 100 g", "Tabla exacta de rendimiento y duración en días según uses 1.5 g, 2 g, 3 g o 4 g por taza para comprar siempre el formato correcto."],
  ["matcha-latte-culinario", "cuantos-gramos-de-matcha-por-taza", "cuantos gramos de matcha por taza", "Cuántos Gramos de Té Matcha Lleva una Taza (Guía Exacta)", "Equivalencias exactas entre gramos, cucharadas chashaku y cucharaditas de café para usucha, matcha latte, iced matcha y koicha."],
  ["matcha-latte-culinario", "como-elegir-grado-matcha-segun-uso", "que grado de matcha elegir segun uso", "Qué Grado de Matcha Elegir Según Cómo lo Vas a Tomar", "Árbol de decisión rápido para no gastar de más en ceremonial si haces bizcochos ni arruinar un té con agua usando polvo culinario."],
  ["matcha-latte-culinario", "matcha-con-agua-vs-matcha-con-leche", "matcha con agua vs con leche", "Matcha con Agua vs Matcha con Leche: Sabor y Absorción", "Diferencias nutricionales, calóricas y sensoriales entre tomar usucha tradicional con agua o matcha latte con leche vegetal o de vaca."],
  ["matcha-latte-culinario", "por-que-no-usar-matcha-ceremonial-reposteria", "usar matcha ceremonial en reposteria", "¿Se Puede Usar Matcha Ceremonial en Repostería? Verdad y Mito", "Por qué el calor del horno destruye los aromas delicados de la primera cosecha y cuándo el grado culinario da incluso mejor resultado."],
  ["matcha-latte-culinario", "como-calcular-dosis-matcha-en-reposteria", "proporcion matcha en recetas reposteria", "Proporción de Té Matcha en Recetas de Repostería (Por Harina)", "Regla práctica del 2% al 5% sobre el peso de la harina para lograr bizcochos, galletas y cremas equilibradas sin amargor."],
  ["matcha-latte-culinario", "matcha-con-colageno-beneficios-y-dosis-real", "matcha con colageno beneficios dosis", "Matcha con Colágeno: Qué Dosis Sirve y Cómo Tomarlo Bien", "Analizamos la sinergia entre péptidos hidrolizados (5–10 g diarios) y catequinas del matcha, y cómo evitar que se apelmace en líquido frío."],
  ["matcha-latte-culinario", "como-preparar-matcha-concentrado-para-varios-dias", "como hacer concentrado de matcha", "¿Se Puede Preparar Matcha con Antelación para Toda la Semana?", "Por qué el matcha batido se oxida en horas y cuál es el método seguro (botella fría hermética máximo 24 h) si necesitas rapidez matutina."],
  ["matcha-latte-culinario", "matcha-para-principiantes-como-acostumbrar-paladar", "matcha para principiantes consejos", "Matcha para Principiantes: Cómo Empezar Sin que Sepa a Hierba", "Guía progresiva de 4 pasos (dosis de 1.5 g, leche de avena barista, temperatura controlada y marcas dulces) para enamorarte del matcha."],
  ["matcha-latte-culinario", "como-sustituir-cafe-por-te-matcha-transicion", "como dejar el cafe y pasar al matcha", "Cómo Cambiar el Café por Té Matcha en 14 Días sin Dolor de Cabeza", "Plan progresivo de dosis de cafeína para hacer la transición del espresso al matcha disfrutando energía estable sin síndrome de abstinencia."],
  ["matcha-latte-culinario", "cuantas-calorias-tiene-un-matcha-latte", "calorias te matcha y matcha latte", "Cuántas Calorías Tiene el Té Matcha Solo y en Matcha Latte", "Tabla comparativa real: 3–6 kcal con agua frente a 90–320 kcal según leche de almendra sin azúcar, avena barista o versión de cafetería."],
  ["matcha-latte-culinario", "errores-al-comprar-te-matcha-en-amazon", "errores al comprar te matcha amazon", "Los 7 Errores Más Caros al Comprar Té Matcha en Amazon", "Cómo revisar fecha de cosecha, vendedor oficial, envase opaco, precio por 100 g y reseñas reales antes de añadir al carrito."],
  ["matcha-latte-culinario", "como-usar-matcha-en-cocteleria-mocktails", "matcha en cocteleria y mocktails", "Té Matcha en Coctelería y Mocktails: Técnicas de Bartender", "Cómo integrar el matcha en bebidas con hielo, cítricos, jengibre o menta sin que decante ni forme espuma jabonosa."],
  ["matcha-latte-culinario", "por-que-el-matcha-de-cafeteria-sabe-dulce", "por que matcha cafeteria sabe dulce", "Por Qué el Matcha Latte de Cafetería Sabe Más Dulce que en Casa", "El secreto de las mezclas pre-endulzadas, leches barista con azúcares de malta y cómo replicar esa cremosidad en casa con menos azúcar."],
  ["matcha-latte-culinario", "como-hacer-matcha-en-la-oficina-o-viaje", "como preparar matcha en la oficina viaje", "Cómo Preparar Té Matcha en la Oficina o de Viaje en 1 Minuto", "Tres métodos portátiles sin enchufes ni suciedad (shaker en frío, termo cerámico y sobres monodosis) para mantener tu hábito fuera de casa."],
  ["matcha-latte-culinario", "matcha-en-leche-fria-sin-agua-caliente", "se puede disolver matcha directo en leche fria", "¿Se Puede Disolver el Matcha Directamente en Leche Fría?", "Por qué la grasa de la leche encapsula los grumos y cómo hacer primero una pasta fría de 20 ml de agua o usar shaker para disolución perfecta."],
  ["matcha-latte-culinario", "cuanto-matcha-comprar-al-mes-guia-consumo", "cuanto te matcha comprar al mes", "Cuánto Té Matcha Necesitas al Mes Según tus Tazas Diarias", "Planificación práctica de compra mensual para equilibrar frescura máxima y mínimo precio por gramo sin desperdiciar polvo oxidado."],

  // === CLUSTER 3: PREPARACIÓN CON CHASEN, ESPUMA Y CUIDADO DEL BAMBÚ (16) ===
  ["batidores-chasen-bambu", "como-usar-batidor-bambu-chasen-tecnica-w", "como usar batidor bambu chasen", "Cómo Usar el Batidor de Bambú Chasen: Técnica en W y M", "Movimiento exacto de muñeca, profundidad sobre el fondo del cuenco y ritmo de 15 segundos para levantar una corona uniforme de microespuma."],
  ["batidores-chasen-bambu", "como-curar-estrenar-chasen-bambu-nuevo", "como curar estrenar chasen nuevo", "Cómo Estrenar y Curar un Chasen Nuevo Antes del Primer Uso", "El ritual de hidratación (Chasen-toshi) en agua tibia durante 1–2 minutos que abre las puntas centrales (blooming) y evita fracturas prematuras."],
  ["batidores-chasen-bambu", "como-limpiar-secar-chasen-sin-moho", "como limpiar y secar batidor bambu chasen", "Cómo Limpiar y Secar tu Chasen de Bambú para Evitar Moho", "Por qué jamás debes usar lavavajillas ni jabón perfumado: rutina de 20 segundos con agua tibia y secado vertical sobre soporte kusenaoshi."],
  ["batidores-chasen-bambu", "como-quitar-moho-chasen-cuando-tirarlo", "moho en batidor bambu chasen que hacer", "Moho Negro en el Chasen de Bambú: ¿Se Puede Salvar o Hay que Tirarlo?", "Cómo diferenciar manchas inofensivas de taninos de té verde frente a hongos reales en el bambú poroso y reglas de seguridad alimentaria."],
  ["batidores-chasen-bambu", "por-que-se-rompen-puntas-del-chasen", "por que se rompen las puntas del chasen", "Por Qué Se Rompen las Puntas de tu Chasen y Cómo Evitarlo", "Los 5 errores mecánicos que parten el bambú (batir en seco, aplastar contra el fondo, agua a 100 °C y guardar en tubo de plástico cerrado)."],
  ["batidores-chasen-bambu", "cuando-cambiar-batidor-bambu-chasen", "cuanto dura un batidor de bambu chasen", "Cuánto Dura un Batidor de Bambú Chasen y Cuándo Renovarlo", "Vida útil real en meses según uso diario y señales claras de fatiga de las hebras que reducen la calidad de la espuma."],
  ["batidores-chasen-bambu", "por-que-mi-matcha-no-hace-espuma", "por que mi te matcha no hace espuma", "Por Qué Mi Té Matcha No Hace Espuma: 7 Causas y Soluciones", "Diagnóstico completo paso a paso: exceso de agua, falta de tamizado, polvo oxidado, cuenco estrecho o movimiento circular en lugar de zigzag."],
  ["batidores-chasen-bambu", "como-preparar-matcha-sin-batidor-bambu", "como preparar te matcha sin batidor chasen", "Cómo Preparar Té Matcha sin Grumos sin Tener Chasen", "Comparamos 5 alternativas caseras reales (frasco con tapa, espumador eléctrico, batidora de varillas, tenedor con pasta previa y shaker)."],
  ["batidores-chasen-bambu", "que-es-el-soporte-kusenaoshi-para-que-sirve", "para que sirve el soporte kusenaoshi", "Para Qué Sirve el Soporte Kusenaoshi y Cómo Colocar el Chasen", "Explicación práctica de cómo la forma acampanada del kusenaoshi preserva la tensión de las hebras y acelera la evaporación del agua."],
  ["batidores-chasen-bambu", "cuanto-mide-una-cuchara-chashaku-en-gramos", "cuantos gramos es una cuchara chashaku", "Cuántos Gramos Es una Cuchara Chashaku (Equivalencia Exacta)", "Pruebas de pesaje real con báscula 0.1 g: diferencia entre chashaku raso (0.8–1.0 g), colmado (1.5 g) y media cucharadita estándar."],
  ["batidores-chasen-bambu", "como-limpiar-cuchara-chashaku-de-bambu", "como limpiar cuchara chashaku bambu", "Cómo Limpiar y Conservar la Cuchara Chashaku de Bambú", "Por qué en la tradición japonesa solo se limpia en seco con papel o paño limpio para evitar que el vapor enderece su curvatura."],
  ["batidores-chasen-bambu", "diferencia-chasen-64-80-100-120-puntas", "diferencia chasen 64 80 100 120 puntas", "Chasen de 64, 80, 100 y 120 Puntas: Qué Cambia en la Taza", "Guía técnica del número de varillas (Kazuho, Hachijubon, Hyakubon) y su relación con koicha espeso frente a usucha espumoso."],
  ["batidores-chasen-bambu", "como-se-fabrica-chasen-artesanal-takayama", "como se hace un chasen takayama japon", "Cómo Se Talla a Mano un Chasen Japonés en Takayama", "El oficio tradicional de 500 años en Nara donde una sola pieza de bambú curado durante tres años se divide en hasta 120 hebras simétricas."],
  ["batidores-chasen-bambu", "se-puede-batir-leche-con-chasen-de-bambu", "se puede usar chasen de bambu con leche", "¿Se Puede Batir Leche con el Chasen de Bambú? Riesgos", "Por qué la grasa y las proteínas de la leche penetran el bambú causando malos olores y cómo preparar correctamente la base con agua primero."],
  ["batidores-chasen-bambu", "tecnica-pasta-previa-pre-slurry-matcha", "tecnica pasta previa matcha sin grumos", "La Técnica de la Pasta Previa (Pre-Slurry) para Cero Grumos", "Cómo mezclar primero el polvo con 15 ml de agua tibia antes de verter el resto logra una emulsión sedosa incluso con agua fría."],
  ["batidores-chasen-bambu", "diferencia-espuma-urasenke-vs-omotesenke", "espuma matcha urasenke vs omotesenke", "Espuma Densa (Urasenke) vs Espuma Ligera (Omotesenke)", "Dos escuelas históricas de ceremonia del té y cómo ajustar los últimos 5 segundos del batido con el chasen para pulir microburbujas."],

  // === CLUSTER 4: CHAWAN, TAMIZADO Y RITUAL COMPLETO (14) ===
  ["tazones-chawan-kits-matcha", "por-que-es-obligatorio-tamizar-te-matcha", "por que tamizar el te matcha", "Por Qué Es Obligatorio Tamizar el Té Matcha Antes de Batir", "La física de la electricidad estática en partículas de 5 micras y cómo 5 segundos con un tamiz furui eliminan el 95% de los grumos."],
  ["tazones-chawan-kits-matcha", "como-elegir-tamano-forma-chawan-ideal", "como elegir chawan te matcha medidas", "Cómo Elegir el Cuenco Chawan Ideal: Diámetro, Fondo y Peso", "Medidas exactas (11–13 cm de diámetro y fondo ancho plano) para mover el chasen libremente sin golpear ni desgastar las hebras."],
  ["tazones-chawan-kits-matcha", "como-limpiar-manchas-te-en-chawan-ceramica", "como limpiar manchas chawan ceramica", "Cómo Limpiar Manchas de Té en un Chawan de Cerámica", "Métodos seguros con agua tibia y bicarbonato suave para cerámica esmaltada frente a los cuidados delicados de la cerámica porosa Raku o Hagi."],
  ["tazones-chawan-kits-matcha", "como-precalentar-chawan-antes-de-batir", "precalentar chawan antes de preparar matcha", "Por Qué Precalentar el Chawan Mejora el Aroma y la Espuma", "Paso clásico de la ceremonia que evita perder 8–10 °C al verter el agua y prepara simultáneamente las puntas del batidor de bambú."],
  ["tazones-chawan-kits-matcha", "diferencia-chawan-verano-hirajawan-invierno-tsutsu", "tipos de chawan verano invierno japon", "Chawan de Verano (Hirajawan) vs Invierno (Tsutsu-jawan)", "Cómo la geometría abierta o cilíndrica del cuenco japonés controla la velocidad de enfriamiento del té según la estación del año."],
  ["tazones-chawan-kits-matcha", "que-utensilios-necesitas-empezar-te-matcha", "utensilios basicos para preparar te matcha", "Qué Utensilios Necesitas Realmente para Empezar con el Matcha", "Separamos los 3 básicos imprescindibles de los accesorios prescindibles para montar tu rincón de matcha según tu presupuesto."],
  ["tazones-chawan-kits-matcha", "se-puede-preparar-matcha-en-taza-normal", "preparar te matcha en taza normal", "¿Se Puede Preparar Té Matcha en una Taza Normal de Desayuno?", "Limitaciones del diámetro estrecho al usar chasen y qué técnicas (espumador eléctrico o cuenco de cereales ancho) funcionan mejor."],
  ["tazones-chawan-kits-matcha", "como-preparar-ceremonia-matcha-en-casa-paso-a-paso", "como preparar te matcha paso a paso tradicional", "Cómo Preparar Té Matcha Tradicional Paso a Paso en Casa", "Secuencia completa en 6 pasos cronometrados: precalentado, hidratación del chasen, tamizado de 2 g, agua a 75 °C, batido en W y pulido final."],
  ["tazones-chawan-kits-matcha", "que-es-el-tamiz-furui-como-usarlo-sin-ensuciar", "que es tamiz furui matcha como usar", "Qué Es un Tamiz Furui y Cómo Tamizar sin Manchar la Cocina", "Uso correcto de la espátula de bambú o el dorso del chashaku sobre malla fina #30–#40 para deshacer microgrumos al instante."],
  ["tazones-chawan-kits-matcha", "materiales-seguros-en-chawan-plomo-cadmio", "chawan ceramica libre de plomo cadmio", "Seguridad en Cuencos Chawan: Esmaltes Libres de Plomo y Cadmio", "Qué certificaciones y acabados revisar al comprar cerámica artesanal online para garantizar uso diario 100% seguro en bebidas calientes."],
  ["tazones-chawan-kits-matcha", "por-que-usar-chawan-oscuro-para-matcha", "por que chawan negro oscuro matcha", "Por Qué los Chawan Negros Realzan el Verde del Té Matcha", "Contraste visual estético en la ceremonia japonesa (Kuro-raku) que permite evaluar al instante el brillo jade y la densidad de la espuma."],
  ["tazones-chawan-kits-matcha", "como-organizar-estacion-matcha-bar-en-casa", "como montar matcha bar en casa", "Cómo Montar un Rincón o Matcha Bar Funcional en Casa", "Distribución inteligente de agua, tamiz, báscula, chasen y almacenaje oscuro para preparar tu taza diaria en menos de 90 segundos."],
  ["tazones-chawan-kits-matcha", "que-es-el-chakin-pano-lino-ceremonia", "que es chakin pano te matcha", "Qué Es el Chakin y Qué Paño Usar para Secar tu Cuenco", "Función del paño blanco de lino en el ritual japonés y cómo secar el interior del chawan antes de tamizar para evitar humedad."],
  ["tazones-chawan-kits-matcha", "como-evitar-que-el-matcha-se-asiente-en-el-fondo", "por que el matcha se queda en el fondo", "Por Qué el Té Matcha Se Asienta en el Fondo y Cómo Reducirlo", "Al ser una suspensión y no una infusión, la gravedad actúa en minutos: cómo la granulometría, la espuma y el batido correcto lo mantienen suspendido."],

  // === CLUSTER 5: ESPUMADORES, MICROESPUMA Y TEXTURAS BARISTA (12) ===
  ["espumadores-electricos-matcha", "como-batir-matcha-con-espumador-electrico-sin-salpicar", "como usar espumador electrico para matcha", "Cómo Batir Té Matcha con Espumador Eléctrico sin Salpicar", "Ángulo de inmersión de 45°, profundidad exacta del cabezal y secuencia encendido-apagado dentro del líquido para una crema sin desorden."],
  ["espumadores-electricos-matcha", "se-puede-echar-matcha-dentro-del-aeroccino", "se puede poner te matcha en aeroccino", "¿Se Puede Echar Polvo de Matcha Dentro del Aeroccino?", "Cuándo se atasca el aro magnético o mancha el fondo antiadherente y el método correcto para combinar jarra eléctrica con un shot de matcha."],
  ["espumadores-electricos-matcha", "como-hacer-microespuma-barista-para-matcha-latte-art", "como hacer microespuma latte art matcha", "Cómo Lograr Microespuma Sedosa para Matcha Latte Art en Casa", "Control de fase de aireación (3–5 segundos) y fase de vórtice a 55–60 °C para dibujar corazones y rosetas sobre un shot denso de matcha."],
  ["espumadores-electricos-matcha", "temperatura-ideal-leche-para-matcha-latte", "temperatura ideal leche matcha latte", "Temperatura Exacta de la Leche para Matcha Latte (55–65 °C)", "Por qué superar los 70 °C quema la lactosa, aplasta la espuma de avena y desnaturaliza las proteínas vegetales arruinando la textura."],
  ["espumadores-electricos-matcha", "por-que-se-corta-leche-vegetal-en-matcha-latte", "por que se corta la leche vegetal en matcha", "Por Qué Se Corta la Leche de Almendra o Soja en tu Matcha", "Efecto del choque térmico, acidez y falta de estabilizantes: cómo evitar grumos cuajados eligiendo bebidas versión Barista y templando antes."],
  ["espumadores-electricos-matcha", "como-hacer-cold-foam-espuma-fria-en-casa", "como hacer espuma fria cold foam matcha", "Cómo Hacer Cold Foam (Espuma Fría) Densa para Iced Matcha", "Tres fórmulas probadas (con leche desnatada, nata ligera o avena barista) usando espumador de mano o jarra en modo frío."],
  ["espumadores-electricos-matcha", "como-limpiar-espumador-electrico-de-mano-y-jarra", "como limpiar espumador electrico leche", "Cómo Limpiar tu Espumador Eléctrico para que Dure Años", "Truco del vaso de agua tibia con una gota de jabón en 5 segundos para varillas y cuidados del revestimiento antiadherente en jarras."],
  ["espumadores-electricos-matcha", "por-que-pierde-potencia-espumador-pilas", "por que espumador electrico gira lento", "Por Qué tu Espumador Eléctrico Pierde Fuerza (Pilas vs USB-C)", "Diferencia de voltaje entre pilas alcalinas desgastadas, recargables NiMH de 1.2 V y baterías de litio USB-C de entrega constante."],
  ["espumadores-electricos-matcha", "como-hacer-matcha-latte-en-licuadora-batidora", "hacer matcha latte en batidora licuadora", "Matcha Latte en Batidora o Licuadora: Cuándo Compensa", "Ventajas para preparar 2–4 raciones a la vez o bebidas con dátiles y mantequilla ghee (bulletproof matcha) con emulsión perfecta."],
  ["espumadores-electricos-matcha", "espuma-grande-vs-microespuma-fina-matcha", "diferencia espuma grande y microespuma matcha", "Burbuja Grande vs Microespuma Aterciopelada: Cómo Corregirla", "Cómo ajustar la altura del cabezal del espumador y golpear suavemente la jarra sobre la mesa para eliminar burbujas gruesas."],
  ["espumadores-electricos-matcha", "como-preparar-shot-concentrado-matcha-para-latte", "como hacer shot de matcha para latte", "Cómo Preparar el Shot Concentrado Perfecto para Matcha Latte", "Proporción de 3 g de matcha en 40 ml de agua a 75–78 °C para conseguir un sabor profundo que no se pierda al añadir 200 ml de leche y hielo."],
  ["espumadores-electricos-matcha", "que-son-las-mallas-nanoscreen-para-espuma", "como funciona nanofoamer mallas espuma", "Cómo Funcionan las Mallas de Microespuma Frente al Resorte", "Explicación mecánica de por qué un tamiz giratorio rompe las burbujas en micras logrando leche brillante estilo lanza de vapor."],

  // === CLUSTER 6: AGUA, TEMPERATURA, CONSERVACIÓN Y SOLUCIÓN DE ERRORES (22) ===
  ["temperatura-conservacion-matcha", "temperatura-exacta-agua-para-te-matcha", "temperatura agua te matcha", "Temperatura Exacta del Agua para Té Matcha (70–80 °C)", "Qué ocurre químicamente a 65 °C, 75 °C, 80 °C y 100 °C con la L-teanina y las catequinas, y tabla de temperatura según cada grado."],
  ["temperatura-conservacion-matcha", "como-medir-80-grados-agua-sin-termometro-yuzamashi", "como saber si el agua esta a 80 grados sin termometro", "Cómo Lograr Agua a 75–80 °C sin Termómetro (Técnica Yuzamashi)", "Método japonés de trasvase entre tazas (cada paso baja ~8–10 °C) y tiempos exactos de reposo tras hervir en hervidor o cazo."],
  ["temperatura-conservacion-matcha", "por-que-mi-te-matcha-sabe-amargo-o-a-pescado", "por que el te matcha sabe amargo o a pescado", "Por Qué Mi Té Matcha Sabe Amargo o a Algas y Cómo Arreglarlo", "Los 4 culpables reales (agua hirviendo, matcha oxidado, grado culinario bebido solo o exceso de dosis) y correcciones inmediatas."],
  ["temperatura-conservacion-matcha", "como-preparar-cold-brew-matcha-mizudashi", "cold brew matcha mizudashi receta", "Cold Brew Matcha (Mizudashi): Extracción en Frío sin Amargor", "Por qué batir o infusionar matcha con agua fría y hielo extrae el máximo dulzor umami bloqueando casi por completo los taninos astringentes."],
  ["temperatura-conservacion-matcha", "que-tipo-de-agua-usar-para-te-matcha", "que agua usar para te matcha", "Qué Tipo de Agua Usar para Té Matcha: Dureza, Cloro y pH", "Cómo la cal del grifo vuelve el matcha plano y parduzco y qué mineralización débil (<100 ppm TDS) dispara el sabor dulce en taza."],
  ["temperatura-conservacion-matcha", "como-conservar-te-matcha-abierto-nevera-despensa", "como conservar te matcha abierto nevera", "Cómo Conservar el Té Matcha Abierto: ¿Nevera o Despensa?", "Reglas contra luz, oxígeno, calor y el temido choque térmico por condensación al sacar la lata fría a una cocina húmeda."],
  ["temperatura-conservacion-matcha", "cuanto-dura-te-matcha-abierto-caducidad", "cuanto dura el te matcha abierto caducidad", "Cuánto Dura el Té Matcha Abierto y Qué Pasa Si Caduca", "Cronología real de frescura (0–30 días pico aromático, 30–60 días óptimo, >90 días oxidación) y si es seguro consumir matcha caducado."],
  ["temperatura-conservacion-matcha", "que-hacer-con-te-matcha-oxidado-o-viejo", "que hacer con te matcha oxidado viejo", "Qué Hacer con Té Matcha Oxidado para No Tirarlo a la Basura", "Usos culinarios inteligentes (bizcochos especiados, cookies, granola, mascarillas caseras) cuando tu polvo perdió su verde vibrante."],
  ["temperatura-conservacion-matcha", "se-puede-congelar-el-te-matcha-cerrado", "se puede congelar el te matcha", "¿Se Puede Congelar el Té Matcha Cerrado? Guía de Descongelado", "Cómo almacenar latas selladas de primera cosecha durante meses y la regla obligatoria de 12–24 horas de atemperado cerrado antes de abrir."],
  ["temperatura-conservacion-matcha", "como-evitar-oxidacion-te-matcha-en-bolsa", "como conservar matcha en bolsa zip", "Cómo Conservar Té Matcha en Bolsa Resellable Sin que Se Oxide", "Técnica de expulsión de aire, doble envase opaco y trasvase seguro a latas herméticas pequeñas para compras de 100 g."],
  ["temperatura-conservacion-matcha", "por-que-el-matcha-se-pone-marron-o-apagado", "por que el te matcha se pone marron", "Por Qué el Té Matcha Se Vuelve Marrón o Verde Oliva", "Explicación química de la degradación de clorofila a feofitina por calor, luz UV y oxígeno, y cómo frenarla desde el día 1."],
  ["temperatura-conservacion-matcha", "como-calibrar-dosis-matcha-con-bascula-01g", "por que pesar el te matcha con bascula", "Por Qué Pesar el Matcha con Báscula de 0.1 g Mejora Cada Taza", "Variaciones de hasta el 60% al medir con cucharillas a ojo y cómo lograr consistencia exacta y control de presupuesto."],
  ["temperatura-conservacion-matcha", "proporcion-agua-matcha-tabla-ratios", "proporcion agua y te matcha tabla", "Tabla de Proporciones Agua y Matcha (Usucha, Latte y Koicha)", "Referencia rápida de gramos de matcha, mililitros de agua y temperatura exacta para 6 preparaciones distintas."],
  ["temperatura-conservacion-matcha", "como-detectar-humedad-grumos-en-matcha", "como quitar humedad grumos te matcha", "Grumos por Estática vs Grumos por Humedad: Cómo Distinguirlos", "Aprende cuándo basta pasar el polvo por un tamiz furui y cuándo el matcha ya absorbió humedad ambiental y perdió frescura."],
  ["temperatura-conservacion-matcha", "se-puede-hervir-agua-en-microondas-para-matcha", "calentar agua microondas para te matcha", "¿Se Puede Calentar el Agua en Microondas para Té Matcha?", "Tiempos aproximados por potencia para alcanzar 75–80 °C sin sobrecalentamiento y por qué remover antes de verter sobre el polvo."],
  ["temperatura-conservacion-matcha", "como-llevar-te-matcha-en-termo-sin-oxidarlo", "llevar te matcha en termo sin que cambie sabor", "Cómo Llevar Té Matcha en Termo sin Que Pierda Color ni Sabor", "Por qué el acero inoxidable sin recubrimiento altera los polifenoles, ventaja del interior cerámico y consejo de llevarlo frío con hielo."],
  ["temperatura-conservacion-matcha", "tiempo-de-reposo-matcha-cuando-beberlo", "cuanto tiempo esperar para beber te matcha", "Por Qué Debes Beber el Té Matcha Recién Batido (Regla 5 Min)", "Qué le ocurre a la crema superficial, la temperatura y la suspensión del polvo si dejas tu chawan olvidado sobre el escritorio."],
  ["temperatura-conservacion-matcha", "como-guardar-varias-latas-matcha-abiertas", "como organizar varias latas de matcha abiertas", "Cómo Gestionar Varias Latas de Matcha Abiertas a la Vez", "Sistema práctico de etiquetado con fecha de apertura y rotación entre lata ceremonial de 30 g y bolsa latte de 100 g."],
  ["temperatura-conservacion-matcha", "impacto-del-hielo-en-sabor-iced-matcha", "tipo de hielo ideal para iced matcha latte", "Hielo Grande vs Hielo Picado en el Iced Matcha Latte", "Cómo el tamaño del cubo de hielo controla la dilución del shot concentrado de matcha y mantiene las capas intactas."],
  ["temperatura-conservacion-matcha", "como-viajar-en-avion-con-te-matcha", "llevar te matcha en equipaje de mano avion", "Viajar en Avión con Té Matcha: Reglas de Equipaje de Mano", "Normativa TSA/aeropuertos para polvos en cabina (>350 ml), embalaje sellado anti-humedad y consejos para llevar tu chasen intacto."],
  ["temperatura-conservacion-matcha", "por-que-el-agua-del-grifo-arruina-la-espuma", "agua dura espuma te matcha", "Agua Dura vs Agua Blanda: Cómo Afecta a la Espuma del Matcha", "Efecto del calcio y magnesio elevados en la formación de película superficial y la dulzura natural de la L-teanina."],
  ["temperatura-conservacion-matcha", "checklist-diagnostico-taza-matcha-perfecta", "como mejorar sabor te matcha en casa", "Checklist de 8 Puntos para Corregir Cualquier Taza de Matcha", "Guía rápida de solución de problemas según el defecto exacto que notas: amargo, aguado, grumoso, sin espuma o insípido."],

  // === CLUSTER 8: SALUD, L-TEANINA, CAFEÍNA Y CONSUMO RESPONSABLE (26) ===
  ["beneficios-salud-cafeina-matcha", "matcha-vs-cafe-cafeina-l-teanina-energia", "matcha vs cafe beneficios cafeina", "Matcha vs Café: Curva de Energía, L-Teanina y Cero Nerviosismo", "Comparativa fisiológica basada en evidencia: por qué la combinación de cafeína y L-teanina entrega 4–6 horas de foco sereno sin crash."],
  ["beneficios-salud-cafeina-matcha", "cuanta-cafeina-tiene-una-taza-de-te-matcha", "cuanta cafeina tiene el te matcha", "Cuánta Cafeína Tiene el Té Matcha por Gramo y por Taza", "Cifras reales (30–35 mg por gramo) comparadas con espresso, café filtrado, té verde en bolsita, té negro y yerba mate."],
  ["beneficios-salud-cafeina-matcha", "que-es-la-l-teanina-del-matcha-ondas-alfa", "que es l teanina te matcha concentracion", "L-Teanina en el Té Matcha: Cómo Potencia la Concentración", "Explicación clara de este aminoácido exclusivo del té sombreado, su efecto sobre las ondas cerebrales alfa y su sinergia con la cafeína."],
  ["beneficios-salud-cafeina-matcha", "antioxidantes-egcg-matcha-vs-te-verde", "catequinas egcg te matcha beneficios", "Catequinas EGCG en el Matcha: Por Qué Supera al Té Verde", "Al ingerir la hoja molida completa en lugar de descartarla, la ingesta de polifenoles antioxidantes se multiplica de forma real y medible."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-y-absorcion-de-hierro-anemia", "te matcha absorcion de hierro anemia", "Té Matcha y Absorción de Hierro: Cómo Tomarlo si Tienes Anemia", "Por qué las catequinas reducen la absorción del hierro no hemo y la regla sencilla de separar tu taza 60 minutos de las comidas principales."],
  ["beneficios-salud-cafeina-matcha", "a-que-hora-dejar-de-tomar-matcha-para-dormir", "a que hora tomar te matcha para dormir bien", "A Qué Hora Dejar de Tomar Té Matcha para No Afectar el Sueño", "Vida media de la cafeína (5–6 horas) y margen recomendado de 8 horas antes de acostarte para proteger la arquitectura del sueño profundo."],
  ["beneficios-salud-cafeina-matcha", "tomar-te-matcha-en-ayunas-nauseas-estomago", "tomar te matcha en ayunas nauseas", "Tomar Té Matcha en Ayunas: Por Qué Da Náuseas y Cómo Evitarlo", "El papel de los taninos sobre la mucosa gástrica vacía y ajustes sencillos (dosis menor, agua menos caliente o acompañamiento ligero)."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-en-el-embarazo-y-lactancia", "se puede tomar te matcha embarazada lactancia", "Té Matcha en el Embarazo y Lactancia: Límites Seguros de Cafeína", "Recomendaciones médicas de referencia (tope de 200 mg/día de cafeína EFSA/OMS) e interacción de las catequinas con el ácido fólico."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-y-ayuno-intermitente-rompe-ayuno", "te matcha rompe el ayuno intermitente", "¿El Té Matcha Rompe el Ayuno Intermitente? Agua vs Latte", "Diferencia clara entre matcha puro con agua (<6 kcal, compatible con ayuno) frente a añadir leche vegetal, colágeno o endulzantes."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-antes-de-entrenar-pre-entreno", "te matcha antes de entrenar pre entreno", "Té Matcha como Pre-Entreno Natural: Dosis y Momento Ideal", "Cómo usar 2–3 g de matcha 45 minutos antes del entrenamiento aeróbico o de fuerza para foco mental y oxidación de grasas sin taquicardia."],
  ["beneficios-salud-cafeina-matcha", "cuantas-tazas-de-matcha-se-pueden-tomar-al-dia", "cuantas tazas de te matcha al dia", "Cuántas Tazas de Té Matcha Es Seguro Tomar al Día", "Rango óptimo habitual (1 a 3 tazas = 2 a 6 g diarios) según tu tolerancia a la cafeína, consumo de café y necesidades de hierro."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-y-metabolismo-control-de-peso", "te matcha metabolismo bajar de peso evidencia", "Té Matcha y Metabolismo: Qué Dice Realmente la Ciencia", "Análisis riguroso sin promesas milagro sobre termogénesis moderada por EGCG + cafeína y su papel dentro de hábitos reales."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-mancha-los-dientes-salud-bucal", "te matcha mancha los dientes salud bucal", "¿El Té Matcha Mancha los Dientes? Comparativa con el Café", "Acción antibacteriana de las catequinas sobre el esmalte y hábitos simples (enjuague con agua o pajita en iced matcha) para evitar pigmentación."],
  ["beneficios-salud-cafeina-matcha", "metales-pesados-plomo-aluminio-en-te-matcha", "plomo aluminio metales pesados te matcha", "Plomo, Aluminio y Radiación en el Té Matcha: Controles Reales", "Por qué el origen japonés certificado reduce drásticamente el riesgo de metales pesados frente a polvos sin trazabilidad de otros países."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-para-estudiar-y-trabajar-enfoque", "te matcha para estudiar concentracion", "Té Matcha para Estudiar y Trabajar: Protocolo de Enfoque", "Cómo dosificar tu primera taza 60–90 minutos después de despertar para evitar bajones vespertinos durante sesiones largas de concentración."],
  ["beneficios-salud-cafeina-matcha", "efectos-secundarios-contraindicaciones-te-matcha", "contraindicaciones efectos secundarios te matcha", "Contraindicaciones y Efectos Secundarios del Té Matcha", "Cuándo moderar o consultar con tu médico: sensibilidad a cafeína, reflujo, medicación anticoagulante/betabloqueantes o anemia ferropénica."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-y-piel-antioxidantes-clorofila", "beneficios te matcha para la piel", "Té Matcha y Salud de la Piel: Antioxidantes, EGCG y Colágeno", "Qué aporta realmente el consumo constante de polifenoles frente al estrés oxidativo y el cuidado cutáneo desde el interior."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-y-ansiedad-estres-cortisol", "te matcha ansiedad estres cortisol", "Té Matcha y Ansiedad: Por Qué Se Tolera Mejor que el Café", "Cómo la L-teanina modula los picos de adrenalina y cuándo conviene optar por dosis suaves de 1.5 g o Hojicha bajo en cafeína."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-tiene-gluten-lactosa-es-vegano", "te matcha tiene gluten es vegano", "¿El Té Matcha Tiene Gluten o Lactosa? Guía para Alergias", "Confirmación sobre el matcha 100% puro y qué ingredientes ocultos debes revisar en mezclas comerciales de matcha latte instantáneo."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-y-presion-arterial-corazon", "te matcha presion arterial hipertension", "Té Matcha y Presión Arterial: Lo Que Debes Saber", "Efecto agudo leve de la cafeína frente a los beneficios vasculares de las catequinas a largo plazo y prudencia si tomas medicación."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-y-microbiota-digestion", "te matcha digestion microbiota intestinal", "Té Matcha y Microbiota Intestinal: Polifenoles Prebióticos", "Cómo las catequinas no absorbidas en el intestino delgado interactúan positivamente con bacterias beneficiosas del colon."],
  ["beneficios-salud-cafeina-matcha", "matcha-vs-yerba-mate-comparativa-energia", "matcha vs yerba mate energia cafeina", "Té Matcha vs Yerba Mate: Cafeína, Antioxidantes y Sabor", "Dos infusiones funcionales con legiones de fans en España y Latinoamérica comparadas en energía, ritual, acidez estomacal y coste diario."],
  ["beneficios-salud-cafeina-matcha", "matcha-vs-te-negro-te-oolong", "matcha vs te negro te oolong", "Té Matcha vs Té Negro y Oolong: Oxidación y Beneficios", "Cómo el procesamiento de la misma planta Camellia sinensis transforma el perfil de cafeína, polifenoles y notas aromáticas."],
  ["beneficios-salud-cafeina-matcha", "pueden-tomar-te-matcha-los-adolescentes", "pueden tomar te matcha adolescentes ninos", "¿Pueden Tomar Té Matcha los Adolescentes o Niños?", "Pautas pediátricas sobre límites de cafeína por peso corporal y alternativas descafeinadas o culinarias suaves."],
  ["beneficios-salud-cafeina-matcha", "clorofila-en-el-te-matcha-mitos-y-realidad", "clorofila te matcha beneficios reales", "Clorofila en el Té Matcha: Ciencia Real Frente al Marketing Detox", "Qué hace realmente la clorofila generada en sombra por la planta y por qué debemos valorar al matcha por su evidencia, no por eslóganes."],
  ["beneficios-salud-cafeina-matcha", "te-matcha-para-deportistas-recuperacion", "te matcha recuperacion muscular deportistas", "Té Matcha en Deportistas de Resistencia y Recuperación", "Hidratación con matcha frío, reducción del daño oxidativo post-ejercicio y combinación práctica con electrolitos o fruta."],
];

// Verify exact raw counts
if (TRANSACTIONAL_RAW.length !== 160) {
  throw new Error(`Expected 160 transactional raw items, got ${TRANSACTIONAL_RAW.length}`);
}
if (INFORMATIONAL_RAW.length !== 180) {
  throw new Error(`Expected 180 informational raw items, got ${INFORMATIONAL_RAW.length}`);
}

// Build normalized items
const allItems = [];
let seqId = 1;

for (const [subtype, cluster, slug, kw, title, meta, models] of TRANSACTIONAL_RAW) {
  const hasImg = Boolean(IMAGE_BRIEFS[slug]);
  allItems.push({
    id: seqId++,
    type: "transactional",
    transactionalSubtype: subtype,
    cluster,
    slug,
    primaryKeyword: kw,
    secondaryKeywords: [
      `${kw} amazon`,
      `${models[0]?.toLowerCase() || kw}`,
      `${cluster.replace(/-/g, " ")}`,
    ],
    searchIntentSummary: `Intención comercial (${subtype}) para posicionar ${kw} con análisis técnico, tablas comparativas y enlaces directos a Amazon España y USA/Latam.`,
    title,
    metaDescription: meta,
    relatedClusterSlugs: [],
    amazonBrandsModels: models,
    targetWords: "1200-1800",
    minWords: 1100,
    requiresImage: hasImg,
    uniqueVisualBrief: hasImg ? IMAGE_BRIEFS[slug] : null,
    seoStatus: "vault",
    releaseAt: LAUNCH_DATE,
    status: "pending",
  });
}

for (const [cluster, slug, kw, title, meta] of INFORMATIONAL_RAW) {
  allItems.push({
    id: seqId++,
    type: "informational",
    transactionalSubtype: null,
    cluster,
    slug,
    primaryKeyword: kw,
    secondaryKeywords: [
      `${kw} guia`,
      `te matcha japones ${kw.split(" ").slice(0, 3).join(" ")}`,
      `${cluster.replace(/-/g, " ")}`,
    ],
    searchIntentSummary: `Intención informativa basada en Google Trends para resolver ${kw} con datos reales, tabla útil, FAQs y recomendación contextual de Amazon.`,
    title,
    metaDescription: meta,
    relatedClusterSlugs: [],
    amazonBrandsModels: [],
    targetWords: "900-1300",
    minWords: 850,
    requiresImage: false,
    uniqueVisualBrief: null,
    seoStatus: "vault",
    releaseAt: LAUNCH_DATE,
    status: "pending",
  });
}

// ---------------------------------------------------------------------------
// SELECT EXACT 68 DAY-1 INDEXED ARTICLES (20% of 340) ACROSS ALL 8 CLUSTERS
// Target Day-1 mix: 36 transactional (incl. all 20 with images) + 32 informational
// ---------------------------------------------------------------------------
const day1Set = new Set();

// 1. All 20 image items MUST be Day-1 indexed
for (const item of allItems) {
  if (item.requiresImage) day1Set.add(item.slug);
}

// 2. Remaining 16 Day-1 transactional items (balanced across clusters 1-6, prioritizing top-ranking/brand/vs)
const txClusters = [
  "matcha-ceremonial-origenes",
  "matcha-latte-culinario",
  "batidores-chasen-bambu",
  "tazones-chawan-kits-matcha",
  "espumadores-electricos-matcha",
  "temperatura-conservacion-matcha",
];
const extraTxCandidates = allItems
  .filter((x) => x.type === "transactional" && !day1Set.has(x.slug))
  .sort((a, b) => {
    const rank = { "top-ranking": 0, brand: 1, "vs-comparison": 2, "product-type": 3, "single-product": 4 };
    return (rank[a.transactionalSubtype] ?? 9) - (rank[b.transactionalSubtype] ?? 9);
  });

let txCursor = 0;
while (day1Set.size < 36) {
  const c = txClusters[txCursor % txClusters.length];
  txCursor++;
  const pick = extraTxCandidates.find((x) => x.cluster === c && !day1Set.has(x.slug));
  if (pick) day1Set.add(pick.slug);
}

// 3. 32 Day-1 informational items balanced across all 8 clusters (guarantees 6-11 active/cluster Day 1)
const infoDay1Quota = {
  "matcha-ceremonial-origenes": 4,
  "matcha-latte-culinario": 3,
  "batidores-chasen-bambu": 3,
  "tazones-chawan-kits-matcha": 3,
  "espumadores-electricos-matcha": 2,
  "temperatura-conservacion-matcha": 4,
  "recetas-bebidas-reposteria-matcha": 7,
  "beneficios-salud-cafeina-matcha": 6,
};
// Total = 4+3+3+3+2+4+7+6 = 32! -> 36 + 32 = 68 exact!
for (const [clusterId, quota] of Object.entries(infoDay1Quota)) {
  const picks = allItems.filter((x) => x.type === "informational" && x.cluster === clusterId).slice(0, quota);
  for (const p of picks) day1Set.add(p.slug);
}

// Mark Day-1 indexed
for (const item of allItems) {
  if (day1Set.has(item.slug)) {
    item.seoStatus = "indexed";
    item.releaseAt = LAUNCH_DATE;
  }
}

// ---------------------------------------------------------------------------
// ASSIGN SMOOTH ROUND-ROBIN VAULT DRIP DATES FOR REMAINING 272 ARTICLES (120 DAYS)
// ---------------------------------------------------------------------------
const vaultItems = allItems.filter((x) => x.seoStatus === "vault");
const clusterOrder = [
  "matcha-ceremonial-origenes",
  "recetas-bebidas-reposteria-matcha",
  "tazones-chawan-kits-matcha",
  "beneficios-salud-cafeina-matcha",
  "matcha-latte-culinario",
  "temperatura-conservacion-matcha",
  "espumadores-electricos-matcha",
  "batidores-chasen-bambu",
];

// Group vault items by cluster, alternating transactional & informational inside each cluster
const clusterQueues = new Map();
for (const c of clusterOrder) {
  const txQ = vaultItems.filter((x) => x.cluster === c && x.type === "transactional");
  const infoQ = vaultItems.filter((x) => x.cluster === c && x.type === "informational");
  const merged = [];
  const maxL = Math.max(txQ.length, infoQ.length);
  for (let i = 0; i < maxL; i++) {
    if (txQ[i]) merged.push(txQ[i]);
    if (infoQ[i]) merged.push(infoQ[i]);
  }
  clusterQueues.set(c, merged);
}

const roundRobinVault = [];
let remaining = vaultItems.length;
while (remaining > 0) {
  for (const c of clusterOrder) {
    const q = clusterQueues.get(c);
    if (q && q.length > 0) {
      roundRobinVault.push(q.shift());
      remaining--;
    }
  }
}

// Spread 272 items uniformly across 120 days (Day +1 to Day +120 => 2026-12-30 to 2027-04-28)
// ~2.27 items/day (~68/month = 20%/month, never > 3/day)
for (let i = 0; i < roundRobinVault.length; i++) {
  const dayOffset = Math.floor((i * 120) / roundRobinVault.length) + 1;
  roundRobinVault[i].releaseAt = addDays(LAUNCH_DATE, dayOffset);
}

// ---------------------------------------------------------------------------
// POPULATE SAFE relatedClusterSlugs (STRICT RULE: target.releaseAt <= item.releaseAt)
// ---------------------------------------------------------------------------
for (const item of allItems) {
  const sameClusterSafe = allItems.filter(
    (other) =>
      other.slug !== item.slug &&
      other.cluster === item.cluster &&
      other.releaseAt <= item.releaseAt
  );
  const crossClusterDay1 = allItems.filter(
    (other) =>
      other.slug !== item.slug &&
      other.cluster !== item.cluster &&
      other.seoStatus === "indexed" &&
      other.type === "transactional"
  );

  const chosen = [];
  for (const cand of sameClusterSafe) {
    if (chosen.length >= 4) break;
    chosen.push(cand.slug);
  }
  for (const cand of crossClusterDay1) {
    if (chosen.length >= 5) break;
    if (!chosen.includes(cand.slug)) chosen.push(cand.slug);
  }
  item.relatedClusterSlugs = chosen;
}

// Sort final output: Day-1 images first, then Day-1 rest, then vault chronologically
const sortedPlan = [...allItems].sort((a, b) => {
  if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
  if (a.seoStatus !== b.seoStatus) return a.seoStatus === "indexed" ? -1 : 1;
  if (a.releaseAt !== b.releaseAt) return a.releaseAt.localeCompare(b.releaseAt);
  return a.id - b.id;
});

sortedPlan.forEach((item, idx) => {
  item.id = idx + 1;
});

const compactJson = "[\n" + sortedPlan.map((x) => JSON.stringify(x)).join(",\n") + "\n]\n";
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, compactJson, "utf8");
console.log(`Generated ${OUT_PATH} with ${sortedPlan.length} entries.`);
