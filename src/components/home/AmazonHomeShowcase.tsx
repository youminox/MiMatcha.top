"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  buildAmazonAffiliateUrl,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  pickPrimarySearchItem,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface ShowcaseItem {
  id: string;
  badge: string;
  name: string;
  subtitle: string;
  specs: string;
  queryES: string;
  queryUS: string;
  fallbackImage: string;
  articleSlug: string;
}

const FLAGSHIP_PRODUCTS: ShowcaseItem[] = [
  {
    id: "matcha-and-co-80g",
    badge: "Ceremonial Uji · Top Ventas",
    name: "Matcha & CO Té Matcha Ceremonial Ecológico (80 g)",
    subtitle: "Primera cosecha ecológica de Uji (Kioto) con umami limpio y verde jade intenso.",
    specs: "Grado Ceremonial · 80 g · 40 tazas aprox.",
    queryES: "Matcha and CO te matcha ceremonial ecologico 80g",
    queryUS: "Matcha and CO organic ceremonial matcha 80g",
    fallbackImage: "/images/articles/matcha-and-co-te-matcha-ceremonial-ecologico.webp",
    articleSlug: "matcha-and-co-te-matcha-ceremonial-ecologico",
  },
  {
    id: "naturalebio-100g",
    badge: "Mejor Calidad-Precio Latte",
    name: "NaturaleBio Té Matcha Ceremonial Ecológico (100 g)",
    subtitle: "Equilibrio sobresaliente para matcha latte diario con leche vegetal o frío con hielo.",
    specs: "Ecológico JAS · 100 g · 50 tazas aprox.",
    queryES: "NaturaleBio te matcha ceremonial 100g",
    queryUS: "NaturaleBio organic ceremonial matcha 100g",
    fallbackImage: "/images/articles/naturalebio-te-matcha-ceremonial-ecologico.webp",
    articleSlug: "naturalebio-te-matcha-ceremonial-ecologico",
  },
  {
    id: "artcome-kit-7pzs",
    badge: "Kit Ceremonia 7 Piezas",
    name: "Artcome Japanese Matcha Tea Set (7 piezas)",
    subtitle: "Chawan cerámico, chasen de bambú, chashaku, soporte kusenaoshi y tamiz anti-grumos.",
    specs: "Set Completo · Cerámica + Bambú Natural",
    queryES: "Artcome kit te matcha 7 piezas",
    queryUS: "Artcome Japanese matcha tea set 7 pcs",
    fallbackImage: "/images/articles/artcome-kit-te-matcha-japones-7-piezas.webp",
    articleSlug: "artcome-kit-te-matcha-japones-7-piezas",
  },
  {
    id: "subminimal-nanofoamer",
    badge: "Espumador Barista USB-C",
    name: "Subminimal NanoFoamer Lithium",
    subtitle: "Microespuma sedosa estilo cafetería en 20 segundos con batería recargable USB-C.",
    specs: "2 Velocidades · NanoScreen · Resistente al agua",
    queryES: "Subminimal NanoFoamer Lithium espumador",
    queryUS: "Subminimal NanoFoamer Lithium USB-C",
    fallbackImage: "/images/articles/subminimal-nanofoamer-lithium-espumador-matcha.webp",
    articleSlug: "subminimal-nanofoamer-lithium-espumador-matcha",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [liveMap, setLiveMap] = useState<Record<string, AmazonLiveItem | null>>({});
  const [altMap, setAltMap] = useState<Record<string, AmazonLiveItem[]>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  useEffect(() => {
    if (region !== "ES") {
      setLiveMap({});
      setAltMap({});
      return;
    }

    let cancelled = false;
    async function load() {
      const bundle = await fetchAmazonBundle({
        searchQueries: FLAGSHIP_PRODUCTS.map((p) => p.queryES),
        country: "ES",
      });
      if (cancelled) return;

      const nextLive: Record<string, AmazonLiveItem | null> = {};
      const nextAlts: Record<string, AmazonLiveItem[]> = {};
      for (const item of FLAGSHIP_PRODUCTS) {
        const hits = bundle.searches[item.queryES] || [];
        const primary = pickPrimarySearchItem(hits);
        nextLive[item.id] = primary;
        nextAlts[item.id] = hits
          .filter((h) => h.in_stock && !h.is_out_of_stock && h.asin !== primary?.asin)
          .slice(0, 1);
      }
      setLiveMap(nextLive);
      setAltMap(nextAlts);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [region]);

  const anyLivePriceES =
    region === "ES" &&
    FLAGSHIP_PRODUCTS.some((item) => Boolean(liveMap[item.id]?.price_display));

  const latestFetchedAt = anyLivePriceES
    ? formatAmazonFetchedAt(
        FLAGSHIP_PRODUCTS.map((p) => liveMap[p.id]?.fetched_at).find(Boolean) || null
      )
    : null;

  return (
    <section
      id="seleccion-amazon"
      className="relative z-10 border-t border-[#100d0c]/12 bg-[#f5ede7] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#1f7a3f] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              <span>Vitrina Estrella · Selección MiMatcha.top</span>
              {anyLivePriceES && <span className="rounded-full bg-white/20 px-2 py-0.5">ES Live</span>}
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Imprescindibles del ritual matcha en Amazon.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Los 4 pilares mejor valorados de nuestra guía: matcha ceremonial ecológico de Uji,
              formato diario de 100 g para lattes, kit tradicional de 7 piezas con chasen y el
              espumador barista USB-C de referencia.
            </p>
          </div>
          <Link href="/mejores-te-matcha-ceremonial-calidad-precio/" className="more">
            Ver ranking ceremonial completo →
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FLAGSHIP_PRODUCTS.map((item) => {
            const live = region === "ES" ? liveMap[item.id] ?? null : null;
            const liveImg =
              region === "ES" && !brokenImages[item.id]
                ? live?.image_large_url || live?.image_medium_url || null
                : null;
            const showLivePrice = region === "ES" && Boolean(live?.price_display);
            const isOut = region === "ES" && Boolean(live?.is_out_of_stock);
            const inStockAlt = region === "ES" ? altMap[item.id]?.[0] || null : null;
            const directUrl = region === "ES" ? live?.detail_page_url || null : null;
            const href =
              directUrl ||
              buildAmazonAffiliateUrl({ queryES: item.queryES, queryUS: item.queryUS }, region);

            return (
              <article
                key={item.id}
                data-reveal=""
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
              >
                <a
                  href={href}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className={
                    liveImg
                      ? "flex aspect-[4/3] w-full items-center justify-center border-b border-[#100d0c]/8 bg-white p-5"
                      : "block overflow-hidden border-b border-[#100d0c]/8 bg-[#e0d4ce]"
                  }
                >
                  {liveImg ? (
                    <img
                      src={liveImg}
                      alt={live?.title || item.name}
                      loading="lazy"
                      onError={() => setBrokenImages((prev) => ({ ...prev, [item.id]: true }))}
                      className="max-h-44 w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <img
                      src={item.fallbackImage}
                      alt={item.name}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  )}
                </a>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="w-fit rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                      {item.badge}
                    </span>
                    {showLivePrice && live?.in_stock && !isOut && (
                      <span className="rounded-full bg-[#1f7a3f]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[#1f7a3f]">
                        ✓ En stock
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-lg font-black leading-snug tracking-[-0.025em] text-[#100d0c]">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/75">
                    {item.subtitle}
                  </p>
                  <p className="mt-2 font-mono text-[11px] font-semibold text-[#100d0c]/60">
                    {item.specs}
                  </p>

                  {/* Strict Hybrid Mode Live ES Price */}
                  {showLivePrice && live && (
                    <div className="mt-3 flex flex-wrap items-baseline gap-2 rounded-2xl border border-[#1f7a3f]/20 bg-[#f7fbf8] px-3 py-2">
                      <span className="text-xl font-black tracking-tight text-[#100d0c]">
                        {live.price_display}
                      </span>
                      {live.list_price_display && live.list_price_display !== live.price_display && (
                        <span className="font-mono text-xs text-[#100d0c]/45 line-through">
                          {live.list_price_display}
                        </span>
                      )}
                      {typeof live.savings_percentage === "number" &&
                        live.savings_percentage > 0 && (
                          <span className="rounded-full bg-[#1f7a3f] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                            -{live.savings_percentage}%
                          </span>
                        )}
                    </div>
                  )}

                  {/* Out-of-stock amber alert + alternative */}
                  {isOut && (
                    <div className="mt-3 rounded-xl border border-amber-400/60 bg-amber-50 p-2.5 text-[11px] text-amber-950">
                      <p className="font-mono font-bold uppercase">Temporalmente sin stock</p>
                      {inStockAlt && (
                        <a
                          href={
                            inStockAlt.detail_page_url ||
                            buildAmazonAffiliateUrl(
                              { queryES: item.queryES, asinES: inStockAlt.asin },
                              "ES"
                            )
                          }
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="mt-1 inline-block font-bold text-[#c8101a] underline"
                        >
                          Ver alternativa en stock
                          {inStockAlt.price_display ? ` (${inStockAlt.price_display})` : ""} →
                        </a>
                      )}
                    </div>
                  )}

                  <div className="mt-auto space-y-2.5 pt-4">
                    <AmazonButton
                      queryES={item.queryES}
                      queryUS={item.queryUS}
                      directUrl={directUrl}
                      regionOverride={region}
                      label="Ver en Amazon"
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-all hover:bg-[#a90c15]"
                    />
                    <Link
                      href={`/${item.articleSlug}/`}
                      className="block text-center text-xs font-bold text-[#0a2a9c] underline-offset-2 hover:text-[#c8101a] hover:underline"
                    >
                      Leer análisis completo →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {anyLivePriceES && latestFetchedAt && (
          <p className="mt-5 text-xs text-[#100d0c]/60">
            Precios y disponibilidad de Amazon.es actualizados el {latestFetchedAt}. Los precios y
            el stock pueden variar en el momento de la compra.
          </p>
        )}
      </div>
    </section>
  );
}
