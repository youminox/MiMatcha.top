# MiMatcha.top

Guía especializada en español sobre té matcha japonés, sus variedades (Uji, Kagoshima, Nishio, Yame y Shizuoka), preparación tradicional y moderna, conservación y consumo diario. Incluye una portada interactiva basada en **Ravel Scroll Film** adaptada al universo del matcha (escenario fijado `700svh` a 60fps con curva cúbica monótona de Hermite, riel rotatorio e hilo ceremonial SVG auto-dibujable), una **Calculadora Interactiva de Costo por Taza y Duración** y **340 artículos SEO verificados** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`).
- **Calculadora de Costo por Taza y Duración (`/calculadora-matcha/` y Home `#calculadora`):** Permite elegir presentaciones reales (20 g, 30 g, 40 g, 80 g, 100 g, 250 g o gramaje personalizado), dosis (1.5 g usucha suave, 2 g tradicional, 3 g matcha latte, 4 g koicha, 6 g repostería), tazas por día y leche opcional para calcular costo real por taza, duración en días, ahorro anual frente a cafetería y diagnóstico de oxidación (>45–60 días abierto).
- **340 Artículos Únicos (0% Canibalización · 8 Clusters):**
  - **160 artículos transaccionales** (`16 top-ranking`, `75 single-product`, `33 product-type`, `14 brand`, `22 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas técnicas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **180 artículos informativos** basados en tendencias reales de Google Trends (recetas virales *Strawberry/Dirty/Cloud/Iced Matcha*, repostería *matcha baking*, ciencia de preparación `70–80 °C`, técnica *Yuzamashi*, cultivares y regiones de Japón, conservación anti-oxidación y salud L-teanina/cafeína/EGCG) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** exactamente **20 fotografías realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **68 artículos activos el Día 1 (20%)** + **272 artículos en bóveda (80%)** liberándose automáticamente en goteo diario uniforme (~2–3/día, 68/mes = 20% mensual) durante 120 días en orden Round-Robin entre los 8 clusters.
- **Chat IA en Español (`gpt-4o-mini`) + Rastreo Global de Clics Amazon (`0 ms` bloqueo):** conectado a Supabase (`mimatcha-chat`, `mimatcha_chat_clicks`) y gestionable desde `charlielingan.com/es/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página de propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario de goteo de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 340 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa (340 artículos, 20 WebP `< 100 KB`, Amazon, click tracker, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope estricto de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
