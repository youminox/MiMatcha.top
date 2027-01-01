import Link from "next/link";
import type { ArticleCardDTO, ArticleData } from "@/lib/types";
import { SUBTYPE_LABELS } from "@/lib/types";
import { getClusterById, LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";
import ReadingProgress from "@/components/ReadingProgress";

const STATIC_PRICE_HEADER_RE =
  /precio\s*(aprox|orientativo|estimado|medio|referencia)|rango\s*de\s*precio|^precio(\s*\(.*\))?$/i;

function sanitizeArticleTable<T extends { headers: string[]; rows: string[][] }>(
  table: T
): T {
  if (!table?.headers?.length) return table;
  const keepIndices = table.headers
    .map((h, idx) => (STATIC_PRICE_HEADER_RE.test(h.trim()) ? -1 : idx))
    .filter((idx) => idx >= 0);
  if (keepIndices.length === table.headers.length || keepIndices.length === 0) {
    return table;
  }
  return {
    ...table,
    headers: keepIndices.map((idx) => table.headers[idx]),
    rows: (table.rows || []).map((row) => keepIndices.map((idx) => row[idx] ?? "")),
  };
}

interface ArticleLayoutProps {
  article: ArticleData;
  related: ArticleCardDTO[];
}

function slugifyHeading(text: string, idx: number): string {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `seccion-${idx + 1}`
  );
}

export default function ArticleLayout({ article, related }: ArticleLayoutProps) {
  const cluster = getClusterById(article.cluster);
  const isTx = article.type === "transactional";
  const hasPhoto = Boolean(isTx && article.requiresImage && article.image);

  const tocItems: { id: string; label: string }[] = [];
  if (article.comparisonTable?.rows?.length) {
    tocItems.push({ id: "tabla-comparativa", label: "Tabla comparativa rápida" });
  }
  if (isTx && article.products && article.products.length > 0) {
    tocItems.push({
      id: "modelos-recomendados",
      label:
        article.transactionalSubtype === "single-product"
          ? "Ficha técnica y alternativas en Amazon"
          : "Análisis de los mejores productos en Amazon",
    });
  }
  (article.sections || []).forEach((s, idx) => {
    const id = s.id || slugifyHeading(s.heading, idx);
    tocItems.push({ id, label: s.heading });
  });
  if (article.buyersGuide?.heading) {
    tocItems.push({ id: "guia-de-compra", label: article.buyersGuide.heading });
  }
  if (article.faqs?.length) {
    tocItems.push({ id: "preguntas-frecuentes", label: "Preguntas frecuentes" });
  }

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.name,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
            ]
          : []),
        {
          "@type": "ListItem",
          position: cluster ? 3 : 2,
          name: article.title,
          item: canonicalUrl,
        },
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      mainEntityOfPage: canonicalUrl,
      ...(hasPhoto && article.image ? { image: `${SITE_URL}${article.image}` } : {}),
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_DOMAIN,
        url: `${SITE_URL}/`,
      },
    },
  ];

  if (isTx && article.products && article.products.length >= 2) {
    graph.push({
      "@type": "ItemList",
      name: article.title,
      numberOfItems: article.products.length,
      itemListElement: article.products.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }),
        }}
      />

      <article className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
        <div className="wrap">
          {/* Breadcrumbs */}
          <nav
            aria-label="Ruta de navegación"
            className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold text-[#100d0c]/65"
          >
            <Link href="/" className="hover:text-[#c8101a]">
              Inicio
            </Link>
            <span>/</span>
            {cluster && (
              <>
                <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                  {cluster.shortName}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-[#100d0c]">{article.primaryKeyword}</span>
          </nav>

          {/* Dual Header Template: Photo Variant (20 Day-1 Transactional) vs Typographic Editorial Variant (320 Articles) */}
          <header
            className={`mt-6 rounded-[2rem] border border-[#100d0c]/15 p-6 sm:p-10 ${
              hasPhoto ? "bg-white/90" : "bg-[#100d0c] text-[#ece0d8]"
            }`}
          >
            <div className={hasPhoto ? "grid items-center gap-8 lg:grid-cols-12" : "max-w-4xl"}>
              <div className={hasPhoto ? "min-w-0 lg:col-span-7" : ""}>
                <div className="flex flex-wrap items-center gap-2">
                  {cluster && (
                    <Link
                      href={`/categoria/${cluster.id}/`}
                      className={`inline-flex rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${
                        hasPhoto
                          ? "bg-[#100d0c] text-[#ece0d8]"
                          : "bg-[#c8101a] text-white"
                      }`}
                    >
                      {cluster.shortName}
                    </Link>
                  )}
                  <span
                    className={`inline-flex rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${
                      hasPhoto
                        ? "bg-[#c8101a]/12 text-[#c8101a]"
                        : "bg-white/12 text-[#ece0d8]"
                    }`}
                  >
                    {isTx && article.transactionalSubtype
                      ? SUBTYPE_LABELS[article.transactionalSubtype]
                      : "Guía Práctica"}
                  </span>
                  <span
                    className={`font-mono text-xs ${
                      hasPhoto ? "text-[#100d0c]/65" : "text-[#ece0d8]/70"
                    }`}
                  >
                    {article.readTime} · Actualizado {article.updatedAt}
                  </span>
                </div>

                <h1
                  className={`mt-5 font-black tracking-[-0.045em] ${
                    hasPhoto ? "text-[#100d0c]" : "text-white"
                  }`}
                  style={{ fontSize: "clamp(32px, 4.4vw, 58px)", lineHeight: 0.98 }}
                >
                  {article.title}
                </h1>

                <p
                  className={`mt-4 text-base leading-relaxed sm:text-lg ${
                    hasPhoto ? "text-[#100d0c]/80" : "text-[#ece0d8]/82"
                  }`}
                >
                  {article.metaDescription}
                </p>

                {article.matchaSpecBadge && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {article.matchaSpecBadge.origin && (
                      <span
                        className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                          hasPhoto
                            ? "bg-[#f5ede7] text-[#100d0c]"
                            : "bg-white/10 text-[#ece0d8]"
                        }`}
                      >
                        Origen: {article.matchaSpecBadge.origin}
                      </span>
                    )}
                    {article.matchaSpecBadge.grade && (
                      <span
                        className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                          hasPhoto
                            ? "bg-[#1f7a3f]/12 text-[#1f7a3f]"
                            : "bg-[#1f7a3f]/35 text-[#c7f9d7]"
                        }`}
                      >
                        Grado: {article.matchaSpecBadge.grade}
                      </span>
                    )}
                    {article.matchaSpecBadge.waterTemp && (
                      <span
                        className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                          hasPhoto
                            ? "bg-[#0a2a9c]/10 text-[#0a2a9c]"
                            : "bg-white/10 text-[#ece0d8]"
                        }`}
                      >
                        Agua: {article.matchaSpecBadge.waterTemp}
                      </span>
                    )}
                    {article.matchaSpecBadge.gramsPerCup && (
                      <span
                        className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                          hasPhoto
                            ? "bg-[#7a4a00]/12 text-[#7a4a00]"
                            : "bg-white/10 text-[#ece0d8]"
                        }`}
                      >
                        Dosis: {article.matchaSpecBadge.gramsPerCup}
                      </span>
                    )}
                  </div>
                )}

                <p
                  className={`mt-5 border-t pt-4 text-xs leading-relaxed ${
                    hasPhoto
                      ? "border-[#100d0c]/10 text-[#100d0c]/60"
                      : "border-white/12 text-[#ece0d8]/65"
                  }`}
                >
                  Transparencia editorial: {SITE_DOMAIN} participa en el Programa de Afiliados de
                  Amazon (España y USA/Latam). Si compras a través de nuestros enlaces podemos
                  recibir una comisión sin coste adicional para ti.{" "}
                  <Link href="/aviso-afiliados-amazon/" className="underline">
                    Más información
                  </Link>
                  .
                </p>
              </div>

              {hasPhoto && article.image && (
                <div className="min-w-0 lg:col-span-5">
                  <figure className="overflow-hidden rounded-3xl border border-[#100d0c]/12 bg-[#e0d4ce] shadow-lg">
                    <img
                      src={article.image}
                      alt={article.imageAlt || article.title}
                      width={article.imageWidth || 840}
                      height={article.imageHeight || 560}
                      className="aspect-[3/2] w-full object-cover"
                    />
                  </figure>
                </div>
              )}
            </div>
          </header>

          {/* Main Grid: Content + Sticky Sidebar */}
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 space-y-10 lg:col-span-8">
              {/* Direct Answer / Quick Verdict Box (Featured Snippet + Retention) */}
              <section
                aria-label={isTx ? "Veredicto rápido" : "Respuesta directa"}
                className="rounded-3xl border-2 border-[#1f7a3f]/30 bg-white p-6 shadow-sm sm:p-8"
              >
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#1f7a3f]">
                  {isTx ? "Veredicto Rápido · Puntos Clave" : "Respuesta Directa"}
                </p>
                <p className="mt-3 text-[18px] leading-[1.6] text-[#100d0c]">
                  {article.directAnswer}
                </p>
              </section>

              {/* Top Comparison Table (Transactional Above the Fold — static price columns stripped for strict Amazon compliance) */}
              {article.comparisonTable && article.comparisonTable.rows?.length > 0 && (() => {
                const cleanTable = sanitizeArticleTable(article.comparisonTable);
                return (
                <section id="tabla-comparativa" className="scroll-mt-28 space-y-4">
                  <h2 className="ravel-h text-3xl sm:text-4xl">
                    {cleanTable.caption || "Tabla comparativa rápida."}
                  </h2>
                  <div className="overflow-x-auto rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm">
                    <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                      <thead className="bg-[#100d0c] text-[#ece0d8]">
                        <tr>
                          {cleanTable.headers.map((h) => (
                            <th key={h} className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#100d0c]/10">
                        {cleanTable.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="transition-colors hover:bg-[#faf5f2]"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3.5 align-top ${
                                  cIdx === 0
                                    ? "font-black text-[#100d0c]"
                                    : "text-[#100d0c]/85"
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
                );
              })()}

              {/* Primary Amazon Products Showcase (Transactional — Live ES Creators API + Hybrid Mode) */}
              {isTx && article.products && article.products.length > 0 && (
                <section id="modelos-recomendados" className="scroll-mt-28 space-y-6">
                  <h2 className="ravel-h text-3xl sm:text-4xl">
                    {article.transactionalSubtype === "single-product"
                      ? "Ficha técnica y alternativas en Amazon."
                      : "Análisis de los productos seleccionados en Amazon."}
                  </h2>
                  <AmazonLiveComparisonBlock products={article.products} showRank />
                </section>
              )}

              {/* Article Sections */}
              {(article.sections || []).map((sec, idx) => {
                const secId = sec.id || slugifyHeading(sec.heading, idx);
                return (
                  <section key={secId} id={secId} className="scroll-mt-28 space-y-4">
                    {sec.level === 3 ? (
                      <h3 className="text-2xl font-black tracking-[-0.03em] text-[#100d0c] sm:text-3xl">
                        {sec.heading}
                      </h3>
                    ) : (
                      <h2 className="ravel-h text-3xl sm:text-4xl">{sec.heading}</h2>
                    )}

                    {(sec.paragraphs || []).map((p, pIdx) => (
                      <p key={pIdx} className="text-[17px] leading-[1.72] text-[#100d0c]/90">
                        {p}
                      </p>
                    ))}

                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="space-y-2.5 rounded-3xl border border-[#100d0c]/12 bg-white/75 p-6 text-[16px] text-[#100d0c]/90">
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="flex gap-3">
                            <span className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-[#c8101a]" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {sec.callout && (
                      <div className="rounded-3xl border-l-4 border-[#c8101a] bg-[#f7eee8] p-5 sm:p-6">
                        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                          {sec.callout.label}
                        </p>
                        <p className="mt-2 text-[16px] leading-relaxed text-[#100d0c]/90">
                          {sec.callout.text}
                        </p>
                      </div>
                    )}

                    {sec.table && sec.table.rows?.length > 0 && (() => {
                      const cleanSecTable = sanitizeArticleTable(sec.table);
                      return (
                      <div className="overflow-x-auto rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm">
                        <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                          <thead className="bg-[#100d0c] text-[#ece0d8]">
                            <tr>
                              {cleanSecTable.headers.map((h) => (
                                <th
                                  key={h}
                                  className="px-4 py-3 font-mono text-xs font-bold uppercase"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#100d0c]/10">
                            {cleanSecTable.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-[#faf5f2]">
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-4 py-3 align-top ${
                                      cIdx === 0
                                        ? "font-black text-[#100d0c]"
                                        : "text-[#100d0c]/85"
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      );
                    })()}
                  </section>
                );
              })}

              {/* Contextual Amazon Card for Informational Articles */}
              {!isTx && article.products && article.products.length > 0 && (
                <section id="recomendacion-amazon" className="scroll-mt-28 space-y-5">
                  <h2 className="ravel-h text-3xl sm:text-4xl">
                    Producto recomendado en Amazon para esta guía.
                  </h2>
                  <AmazonLiveComparisonBlock products={article.products} showRank={false} />
                </section>
              )}

              {/* Buyer's Guide Block */}
              {article.buyersGuide && (
                <section
                  id="guia-de-compra"
                  className="scroll-mt-28 space-y-4 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-9"
                >
                  <span className="inline-flex rounded-full bg-[#100d0c] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
                    Criterios de Compra MiMatcha.top
                  </span>
                  <h2 className="ravel-h text-3xl sm:text-4xl">{article.buyersGuide.heading}</h2>
                  {(article.buyersGuide.paragraphs || []).map((p, idx) => (
                    <p key={idx} className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                      {p}
                    </p>
                  ))}
                </section>
              )}

              {/* Calculator CTA Banner */}
              <section className="rounded-[2rem] bg-[#100d0c] p-7 text-[#ece0d8] sm:p-9">
                <span className="inline-flex rounded-full bg-[#1f7a3f] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Herramienta Gratuita · Costo Real
                </span>
                <h2 className="mt-4 text-3xl font-black tracking-[-0.04em] text-white sm:text-4xl">
                  ¿Cuánto te cuesta realmente cada taza de matcha?
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#ece0d8]/80">
                  Calcula al instante cuántas tazas rinde tu lata de 30 g, 40 g, 80 g o bolsa de
                  100 g, cuántos días durará abierta antes de oxidarse y cuánto ahorras al mes
                  frente a cafeterías.
                </p>
                <div className="mt-5">
                  <Link href="/calculadora-matcha/" className="btn">
                    Abrir Calculadora de Costo por Taza
                  </Link>
                </div>
              </section>

              {/* FAQs Accordion */}
              {article.faqs && article.faqs.length > 0 && (
                <section id="preguntas-frecuentes" className="scroll-mt-28 space-y-4">
                  <h2 className="ravel-h text-3xl sm:text-4xl">Preguntas frecuentes.</h2>
                  <div className="space-y-3">
                    {article.faqs.map((faq) => (
                      <details
                        key={faq.question}
                        className="group rounded-3xl border border-[#100d0c]/15 bg-white p-5 sm:p-6"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-black tracking-[-0.02em] text-[#100d0c]">
                          <span>{faq.question}</span>
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ece0d8] font-mono text-base font-black transition-transform group-open:rotate-45">
                            +
                          </span>
                        </summary>
                        <p className="mt-3 border-t border-[#100d0c]/10 pt-3 text-[16px] leading-relaxed text-[#100d0c]/85">
                          {faq.answer}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* E-E-A-T Editorial Author & Methodology Box */}
              <section className="rounded-3xl border border-[#100d0c]/15 bg-[#f7efe9] p-6 sm:p-7">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Metodología Editorial y Autoría E-E-A-T
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#100d0c]/85">
                  Contenido elaborado y verificado por el equipo de <strong>{SITE_DOMAIN}</strong>{" "}
                  bajo la dirección editorial de{" "}
                  <Link
                    href="/carlos-eden-lingan-borja/"
                    className="font-black text-[#100d0c] underline decoration-[#c8101a]"
                  >
                    {LEGAL_OWNER.name}
                  </Link>
                  . Evaluamos origen japonés (Uji, Kagoshima, Nishio), cosecha, granulometría,
                  materiales del chasen/chawan y precio real por taza de 2 g.{" "}
                  <Link href="/sobre-nosotros/" className="font-bold text-[#0a2a9c] underline">
                    Cómo investigamos y evaluamos los productos →
                  </Link>
                </p>
              </section>
            </div>

            {/* Sticky Sidebar: TOC + Related Articles */}
            <aside className="min-w-0 space-y-6 lg:col-span-4">
              <div className="sticky top-28 space-y-6">
                {tocItems.length > 0 && (
                  <nav
                    aria-label="Tabla de contenidos"
                    className="rounded-3xl border border-[#100d0c]/15 bg-white p-6 shadow-sm"
                  >
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                      Índice de contenidos
                    </p>
                    <ol className="mt-3 space-y-2 text-sm">
                      {tocItems.map((item, idx) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="flex gap-2 font-semibold text-[#100d0c]/80 transition-colors hover:text-[#c8101a]"
                          >
                            <span className="font-mono text-xs text-[#100d0c]/45">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span>{item.label}</span>
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}

                {related.length > 0 && (
                  <div className="rounded-3xl border border-[#100d0c]/15 bg-white p-6 shadow-sm">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#1f7a3f]">
                      Guías y Rankings Relacionados
                    </p>
                    <ul className="mt-4 space-y-3">
                      {related.map((rel) => (
                        <li
                          key={rel.slug}
                          className="border-b border-[#100d0c]/10 pb-3 last:border-b-0 last:pb-0"
                        >
                          <Link
                            href={`/${rel.slug}/`}
                            className="group block space-y-1"
                          >
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                              {rel.type === "transactional" && rel.transactionalSubtype
                                ? SUBTYPE_LABELS[rel.transactionalSubtype]
                                : "Guía Práctica"}
                            </span>
                            <p className="text-sm font-black leading-snug text-[#100d0c] transition-colors group-hover:text-[#c8101a]">
                              {rel.title}
                            </p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}
