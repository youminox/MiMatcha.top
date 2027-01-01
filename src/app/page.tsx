import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelMatchaScrollFilm from "@/components/home/RavelMatchaScrollFilm";
import RavelMatchaShowcaseSection from "@/components/home/RavelMatchaShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import MatchaCostCalculator from "@/components/MatchaCostCalculator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_DOMAIN} — Guía de Té Matcha Japonés, Calculadora por Taza y Comparativas Amazon`,
  },
  description:
    "Guía especializada en español sobre té matcha japonés, variedades de Uji y Kagoshima, preparación sin amargor, recetas virales y calculadora interactiva de costo por taza y duración con comparativas reales en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Té Matcha Japonés, Calculadora de Costo por Taza y Comparativas`,
    description:
      "Calcula el costo real por taza y cuántos días dura tu lata de matcha, domina la preparación a 75 °C y compara las mejores marcas, chasen, chawan, espumadores y kits en Amazon.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Cuál es la diferencia real entre té matcha ceremonial y grado culinario o latte?",
    a: "El matcha ceremonial proviene de la primera cosecha de primavera (Ichibancha) de hojas jóvenes cultivadas en sombra durante 20 a 30 días, molidas en molinos de piedra de granito. Tiene un verde jade intenso, sabor dulce umami y casi cero amargor, ideal para beber solo con agua (usucha). El grado latte o culinario procede de cosechas posteriores con un perfil más astringente y robusto pensado para no perder presencia al mezclarse con leche vegetal o en repostería.",
  },
  {
    q: "¿Cuántas tazas rinde una lata de 30 gramos o una bolsa de 100 gramos de té matcha?",
    a: "Con una dosis estándar de 2 gramos por taza (dos cucharaditas chashaku rasas), una lata de 30 gramos rinde exactamente 15 tazas (unos 15 días tomando una al día) y una bolsa de 100 gramos rinde 50 tazas. Si preparas matcha lattes intensos de 3 gramos, una lata de 30 g dará 10 tazas. Usa nuestra calculadora superior para ajustar tu dosis exacta y verificar si el envase se oxidará antes de terminarlo.",
  },
  {
    q: "¿Por qué mi té matcha sabe amargo o queda con grumos en el fondo?",
    a: "Las dos causas principales son usar agua hirviendo a 100 °C (que quema las catequinas; el rango correcto es 70–80 °C) y no tamizar el polvo antes de batir. Al tener partículas de 5 a 10 micras con carga electrostática, el matcha se apelmaza fácilmente: pásalo por un tamiz fino (furui), añade primero 15 ml de agua tibia para formar una pasta lisa y luego bate enérgicamente en forma de W o M con un chasen hidratado o un espumador potente.",
  },
  {
    q: "¿Cómo conservar el té matcha abierto para que no pierda color ni antioxidantes?",
    a: "Los cuatro enemigos del matcha son el oxígeno, la luz UV, el calor y la humedad. Guárdalo siempre en su lata metálica opaca o bolsa zip con el aire expulsado, dentro de un lugar fresco y oscuro. Si vives en un clima cálido y lo guardas en la nevera, déjalo atemperar unos minutos cerrado antes de abrirlo para evitar que la condensación humedezca el polvo.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Matcha Film (700svh) + Fixed Rail */}
      <RavelMatchaScrollFilm />

      {/* 2. Ravel-Style 2-Row Showcase + Self-Drawing Continuous Ceremonial Thread */}
      <RavelMatchaShowcaseSection />

      {/* 3. Interactive Cost-per-Cup & Tin Duration Calculator */}
      <MatchaCostCalculator publishedSlugs={publishedSlugs} />

      {/* 3.5. Live Amazon ES Showcase (4 Flagship Matcha Niche Products) */}
      <AmazonHomeShowcase />

      {/* 4. Mandatory Home Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Productos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales clave de nuestra guía: rankings pilares y pruebas
                  técnicas de Ippodo, Matcha &amp; CO, NaturaleBio, Naoki, Jade Leaf, Encha, kits
                  Artcome y Buucup, espumadores Subminimal NanoFoamer y Nespresso Aeroccino 4, y
                  hervidores Fellow Stagg EKG en Amazon.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver archivo completo →
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
                >
                  <div className="overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="w-fit rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                      {item.transactionalSubtype
                        ? SUBTYPE_LABELS[item.transactionalSubtype]
                        : "Comparativa"}
                    </span>
                    <h3 className="mt-2.5 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c] transition-colors group-hover:text-[#c8101a]">
                      {item.title}
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#100d0c]/75 line-clamp-3">
                      {item.metaDescription}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-black text-[#c8101a]">
                      Ver análisis →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 8 Thematic Clusters / Silos Directory */}
      <section className="relative z-10 border-t border-[#100d0c]/12 bg-[#f5ede7] py-16 sm:py-24">
        <div className="wrap">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Arquitectura Temática · 8 Especialidades
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Explora por categoría.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((cluster) => {
              const activeCount = countByCluster.get(cluster.id) || 0;
              return (
                <Link
                  key={cluster.id}
                  href={`/categoria/${cluster.id}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-3xl border border-[#100d0c]/15 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#1f7a3f]">
                      {cluster.heroBadge}
                    </span>
                    <h3 className="mt-2 text-xl font-black tracking-[-0.03em] text-[#100d0c] group-hover:text-[#c8101a]">
                      {cluster.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#100d0c]/75">
                      {cluster.description}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-[#100d0c]/10 pt-3 font-mono text-xs font-bold">
                    <span className="text-[#100d0c]/65">{activeCount} guías activas</span>
                    <span className="text-[#c8101a]">Explorar →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Featured Informational & Google Trends Guides */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/12 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#1f7a3f] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Tendencias Google Trends · Preparación y Recetas
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Guías prácticas y recetas.
                </h2>
              </div>
              <Link href="/categoria/recetas-bebidas-reposteria-matcha/" className="more">
                Todas las recetas y guías →
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col rounded-3xl border border-[#100d0c]/15 bg-white/85 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#1f7a3f] hover:shadow-lg"
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#1f7a3f]">
                    Guía Práctica · {info.readTime}
                  </span>
                  <h3 className="mt-2.5 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c] group-hover:text-[#1f7a3f]">
                    {info.title}
                  </h3>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-[#100d0c]/75 line-clamp-3">
                    {info.metaDescription}
                  </p>
                  <span className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#c8101a]">
                    Leer guía →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Home FAQs + Editorial Methodology */}
      <section className="relative z-10 border-t border-[#100d0c]/12 bg-[#f5ede7] py-16 sm:py-24">
        <div className="wrap max-w-4xl space-y-8">
          <div>
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Resolvemos tus Dudas
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-5xl">
              Preguntas frecuentes sobre té matcha.
            </h2>
          </div>

          <div className="space-y-3">
            {HOME_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-3xl border border-[#100d0c]/15 bg-white p-6"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-black tracking-[-0.02em] text-[#100d0c]">
                  <span>{faq.q}</span>
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ece0d8] font-mono text-base font-black transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 border-t border-[#100d0c]/10 pt-3 text-base leading-relaxed text-[#100d0c]/85">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
