"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  buildAmazonAffiliateUrl,
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonSearchAlternatives,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  pickPrimarySearchItem,
  type AmazonLiveItem,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  rankIndex?: number;
  compact?: boolean;
  /** Optional coordinated props from AmazonLiveComparisonBlock */
  coordinated?: boolean;
  region?: AmazonRegion;
  liveItem?: AmazonLiveItem | null;
  alternatives?: AmazonLiveItem[];
  variations?: AmazonVariation[];
}

function hasCurrencySymbol(value?: string): boolean {
  if (!value) return false;
  return /[€$]|eur|usd/i.test(value);
}

export default function AmazonProductCard({
  product,
  rankIndex,
  compact = false,
  coordinated = false,
  region: regionProp,
  liveItem: liveItemProp,
  alternatives: alternativesProp,
  variations: variationsProp,
}: AmazonProductCardProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonRegion>("ES");
  const [selfLiveItem, setSelfLiveItem] = useState<AmazonLiveItem | null>(null);
  const [selfAlternatives, setSelfAlternatives] = useState<AmazonLiveItem[]>([]);
  const [selfVariations, setSelfVariations] = useState<AmazonVariation[]>([]);
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (coordinated) return;
    setDetectedRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setDetectedRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, [coordinated]);

  const region = regionProp ?? detectedRegion;

  // Standalone self-fetch only when not coordinated by AmazonLiveComparisonBlock
  useEffect(() => {
    if (coordinated) return;
    if (region !== "ES") {
      setSelfLiveItem(null);
      setSelfAlternatives([]);
      setSelfVariations([]);
      return;
    }

    let cancelled = false;
    async function load() {
      const res = await fetchAmazonBundle({
        asins: product.asinES ? [product.asinES] : undefined,
        searchQueries: product.queryES ? [product.queryES] : undefined,
        variationAsin: product.asinES || undefined,
        country: "ES",
      });
      if (cancelled) return;

      const byAsin = product.asinES ? res.items[product.asinES.toUpperCase()] : null;
      const searchHits = product.queryES ? res.searches[product.queryES] || [] : [];
      const primary = byAsin || pickPrimarySearchItem(searchHits);
      setSelfLiveItem(primary);

      const alts = searchHits.filter(
        (it) => it.in_stock && !it.is_out_of_stock && it.asin !== primary?.asin
      );
      setSelfAlternatives(alts.slice(0, 3));

      if (res.variations.length > 1) {
        setSelfVariations(res.variations);
      } else if (primary?.asin && !product.asinES) {
        const vRes = await fetchAmazonVariations(primary.asin, "ES");
        if (!cancelled && vRes.variations.length > 1) {
          setSelfVariations(vRes.variations);
        }
      }

      if (primary?.is_out_of_stock && alts.length === 0 && product.queryES) {
        const extra = await fetchAmazonSearchAlternatives(product.queryES, "ES", 4);
        if (!cancelled) {
          setSelfAlternatives(
            extra
              .filter((it) => it.in_stock && !it.is_out_of_stock && it.asin !== primary.asin)
              .slice(0, 3)
          );
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [coordinated, region, product.asinES, product.queryES]);

  const liveItem = coordinated ? (liveItemProp ?? null) : selfLiveItem;
  const alternatives = coordinated ? (alternativesProp ?? []) : selfAlternatives;
  const variations = coordinated ? (variationsProp ?? []) : selfVariations;

  const activeVariation = useMemo(() => {
    if (region !== "ES" || variations.length <= 1) return null;
    if (selectedVariationAsin) {
      return variations.find((v) => v.asin === selectedVariationAsin) || variations[0];
    }
    if (liveItem?.asin) {
      const match = variations.find((v) => v.asin === liveItem.asin);
      if (match) return match;
    }
    return variations[0];
  }, [region, variations, selectedVariationAsin, liveItem?.asin]);

  useEffect(() => {
    setImgFailed(false);
  }, [activeVariation?.image_url, liveItem?.image_large_url, liveItem?.image_medium_url, region]);

  const isES = region === "ES";
  const imageUrl = isES
    ? activeVariation?.image_url || liveItem?.image_large_url || liveItem?.image_medium_url || null
    : null;

  const displayPrice = isES
    ? activeVariation?.price_display ?? liveItem?.price_display ?? null
    : null;
  const listPriceDisplay = isES
    ? activeVariation?.list_price_display ?? liveItem?.list_price_display ?? null
    : null;
  const savingsPct = isES
    ? activeVariation?.savings_percentage ?? liveItem?.savings_percentage ?? null
    : null;
  const inStock = isES ? (activeVariation ? activeVariation.in_stock : Boolean(liveItem?.in_stock)) : false;
  const isOutOfStock = isES
    ? activeVariation
      ? activeVariation.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;
  const directUrl = isES
    ? activeVariation?.detail_page_url || liveItem?.detail_page_url || null
    : null;

  // STRICT HYBRID MODE: show live pricing ONLY when region === "ES" && live && price_display exists
  const showLivePriceBlock = isES && Boolean(displayPrice);
  const fetchedLabel = showLivePriceBlock ? formatAmazonFetchedAt(liveItem?.fetched_at) : null;

  const inStockAlternatives = isES
    ? alternatives.filter((a) => a.in_stock && !a.is_out_of_stock).slice(0, 3)
    : [];

  const safeCostNote =
    product.costPerCupEstimate && !hasCurrencySymbol(product.costPerCupEstimate)
      ? product.costPerCupEstimate
      : null;

  return (
    <article
      data-reveal=""
      className="group rounded-3xl border border-[#100d0c]/15 bg-white/90 p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/45 hover:shadow-xl sm:p-7"
    >
      <div className={imageUrl && !imgFailed ? "grid gap-6 md:grid-cols-12" : ""}>
        {/* HD Amazon Product Photo in White Frame (when live ES image arrives) */}
        {imageUrl && !imgFailed && (
          <div className="md:col-span-4">
            <a
              href={
                directUrl ||
                buildAmazonAffiliateUrl(
                  {
                    queryES: product.queryES,
                    queryUS: product.queryUS,
                    asinES: product.asinES,
                    asinUS: product.asinUS,
                  },
                  region
                )
              }
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-4 shadow-inner transition-transform duration-300 group-hover:scale-[1.02]"
            >
              <img
                src={imageUrl}
                alt={activeVariation?.title || liveItem?.title || product.name}
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="max-h-52 w-full object-contain"
              />
            </a>
          </div>
        )}

        <div className={imageUrl && !imgFailed ? "md:col-span-8" : ""}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {typeof rankIndex === "number" && (
                  <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#100d0c] px-2.5 font-mono text-xs font-bold text-[#ece0d8]">
                    #{rankIndex + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex rounded-full bg-[#c8101a]/12 px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
                    {product.badge}
                  </span>
                )}
                {showLivePriceBlock && inStock && !isOutOfStock && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1f7a3f]/12 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#1f7a3f]">
                    ✓ En stock
                  </span>
                )}
              </div>
              <h3 className="text-2xl font-black tracking-[-0.03em] text-[#100d0c] sm:text-[26px]">
                {product.name}
              </h3>
              <p className="text-sm font-semibold text-[#0a2a9c]">
                Ideal para: {product.bestFor}
              </p>
            </div>

            {!showLivePriceBlock && (
              <AmazonButton
                queryES={product.queryES}
                queryUS={product.queryUS}
                asinES={product.asinES}
                asinUS={product.asinUS}
                directUrl={directUrl}
                regionOverride={region}
                label="Ver en Amazon"
              />
            )}
          </div>

          {/* LIVE AMAZON ES PRICE BLOCK (Strictly ONLY when region === "ES" && live && price_display) */}
          {showLivePriceBlock && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1f7a3f]/25 bg-[#f7fbf8] px-4 py-3">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                    {displayPrice}
                  </span>
                  {listPriceDisplay && listPriceDisplay !== displayPrice && (
                    <span className="font-mono text-sm text-[#100d0c]/45 line-through">
                      {listPriceDisplay}
                    </span>
                  )}
                  {typeof savingsPct === "number" && savingsPct > 0 && (
                    <span className="inline-flex rounded-full bg-[#1f7a3f] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                      -{savingsPct}%
                    </span>
                  )}
                </div>
                {fetchedLabel && (
                  <p className="text-[11px] text-[#100d0c]/55">
                    Precio y disponibilidad en Amazon.es a fecha {fetchedLabel} (pueden variar).
                  </p>
                )}
              </div>

              <AmazonButton
                queryES={product.queryES}
                queryUS={product.queryUS}
                asinES={product.asinES}
                asinUS={product.asinUS}
                directUrl={directUrl}
                regionOverride={region}
                label={isOutOfStock ? "Ver opciones en Amazon" : "Ver oferta en Amazon"}
              />
            </div>
          )}

          {/* INTERACTIVE VARIATIONS SELECTOR (GetVariations when variations.length > 1 in ES) */}
          {isES && variations.length > 1 && (
            <div className="mt-4 space-y-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/65">
                Formatos / Variantes disponibles en Amazon.es
              </p>
              <div className="flex flex-wrap gap-2">
                {variations.map((v) => {
                  const selected = activeVariation?.asin === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVariationAsin(v.asin)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                        selected
                          ? "border-[#100d0c] bg-[#100d0c] text-[#ece0d8] shadow-sm"
                          : "border-[#100d0c]/20 bg-[#faf6f3] text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      <span>{v.label}</span>
                      {v.price_display && (
                        <span className="ml-1.5 font-mono opacity-85">· {v.price_display}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* OUT OF STOCK AMBER ALERT + AUTOMATIC IN-STOCK ALTERNATIVES */}
          {isES && isOutOfStock && (
            <div className="mt-4 rounded-2xl border border-amber-400/60 bg-amber-50 p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-900">
                <span>⚠</span>
                <span>Temporalmente sin stock en Amazon España</span>
              </div>
              {inStockAlternatives.length > 0 ? (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-semibold text-amber-950/80">
                    Alternativas disponibles ahora mismo en stock:
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {inStockAlternatives.map((alt) => (
                      <a
                        key={alt.asin}
                        href={
                          alt.detail_page_url ||
                          buildAmazonAffiliateUrl(
                            { queryES: product.queryES, asinES: alt.asin },
                            "ES"
                          )
                        }
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="flex items-center gap-3 rounded-xl border border-amber-300/70 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                      >
                        {(alt.image_medium_url || alt.image_large_url) && (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1">
                            <img
                              src={alt.image_medium_url || alt.image_large_url || ""}
                              alt={alt.title || "Alternativa en stock"}
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-xs font-bold leading-snug text-[#100d0c]">
                            {alt.title || "Ver alternativa en Amazon.es"}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            {alt.price_display && (
                              <span className="font-mono text-xs font-black text-[#100d0c]">
                                {alt.price_display}
                              </span>
                            )}
                            <span className="rounded-full bg-[#1f7a3f]/12 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1f7a3f]">
                              ✓ En stock
                            </span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 text-xs text-amber-950/80">
                  Puedes comprobar otros formatos disponibles o vendedores alternativos en el enlace
                  de Amazon.
                </p>
              )}
            </div>
          )}

          {(product.originOrMaterial ||
            product.gradeOrType ||
            product.weightOrCapacity ||
            safeCostNote) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {product.originOrMaterial && (
                <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
                  Origen / Material: {product.originOrMaterial}
                </span>
              )}
              {product.gradeOrType && (
                <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
                  Grado / Tipo: {product.gradeOrType}
                </span>
              )}
              {product.weightOrCapacity && (
                <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
                  Formato: {product.weightOrCapacity}
                </span>
              )}
              {safeCostNote && (
                <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#1f7a3f]">
                  Rendimiento: {safeCostNote}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-[16px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      {!compact && product.keySpecs?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="rounded-full border border-[#100d0c]/12 bg-[#faf6f3] px-3 py-1 text-xs font-semibold text-[#100d0c]/80"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      {!compact && (product.pros?.length > 0 || product.cons?.length > 0) && (
        <div className="mt-5 grid gap-4 border-t border-[#100d0c]/10 pt-5 sm:grid-cols-2">
          {product.pros?.length > 0 && (
            <div className="rounded-2xl bg-[#1f7a3f]/[0.06] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#1f7a3f]">
                Puntos fuertes
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.pros.map((pro) => (
                  <li key={pro} className="flex gap-2">
                    <span className="font-black text-[#1f7a3f]">✓</span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {product.cons?.length > 0 && (
            <div className="rounded-2xl bg-[#c8101a]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Aspectos a valorar
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.cons.map((con) => (
                  <li key={con} className="flex gap-2">
                    <span className="font-black text-[#c8101a]">–</span>
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <span className="text-xs text-[#100d0c]/60">
          Enlace de afiliado geolocalizado · Disponibilidad y precio actualizado directamente en
          Amazon
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={product.asinES}
          asinUS={product.asinUS}
          directUrl={directUrl}
          regionOverride={region}
          label="Comprobar en Amazon"
        />
      </div>
    </article>
  );
}
