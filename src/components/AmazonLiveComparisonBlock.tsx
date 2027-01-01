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
import AmazonProductCard from "@/components/AmazonProductCard";
import AmazonButton from "@/components/AmazonButton";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  showRank?: boolean;
  compact?: boolean;
}

interface ResolvedProductState {
  liveItem: AmazonLiveItem | null;
  alternatives: AmazonLiveItem[];
  variations: AmazonVariation[];
}

export default function AmazonLiveComparisonBlock({
  products,
  showRank = true,
  compact = false,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [resolvedMap, setResolvedMap] = useState<Record<string, ResolvedProductState>>({});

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

  const productsKey = useMemo(
    () => products.map((p) => `${p.name}|${p.asinES || ""}|${p.queryES || ""}`).join(";;"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) {
      setResolvedMap({});
      return;
    }

    let cancelled = false;
    async function loadAll() {
      const asins = products.map((p) => p.asinES).filter((a): a is string => Boolean(a));
      const queries = products.map((p) => p.queryES).filter((q): q is string => Boolean(q));
      const firstAsin = asins[0];

      const bundle = await fetchAmazonBundle({
        asins,
        searchQueries: queries,
        variationAsin: firstAsin,
        country: "ES",
      });
      if (cancelled) return;

      const nextMap: Record<string, ResolvedProductState> = {};
      const outOfStockNeedingAlts: ArticleProduct[] = [];
      let leadResolvedAsin: { name: string; asin: string } | null = null;

      for (const prod of products) {
        const byAsin = prod.asinES ? bundle.items[prod.asinES.toUpperCase()] || null : null;
        const searchHits = prod.queryES ? bundle.searches[prod.queryES] || [] : [];
        const primary = byAsin || pickPrimarySearchItem(searchHits);
        const alts = searchHits
          .filter((it) => it.in_stock && !it.is_out_of_stock && it.asin !== primary?.asin)
          .slice(0, 3);

        const initialVars =
          prod.asinES && firstAsin && prod.asinES.toUpperCase() === firstAsin.toUpperCase()
            ? bundle.variations
            : [];

        nextMap[prod.name] = {
          liveItem: primary,
          alternatives: alts,
          variations: initialVars,
        };

        if (primary?.is_out_of_stock && alts.length === 0 && prod.queryES) {
          outOfStockNeedingAlts.push(prod);
        }
        if (!leadResolvedAsin && primary?.asin && initialVars.length === 0) {
          leadResolvedAsin = { name: prod.name, asin: primary.asin };
        }
      }

      setResolvedMap(nextMap);

      // Fetch variations for the primary resolved product if live ES ASIN was obtained via search
      const extraPromises: Promise<void>[] = [];
      if (leadResolvedAsin) {
        const target = leadResolvedAsin;
        extraPromises.push(
          fetchAmazonVariations(target.asin, "ES").then((vRes) => {
            if (cancelled || vRes.variations.length <= 1) return;
            setResolvedMap((prev) => ({
              ...prev,
              [target.name]: {
                ...(prev[target.name] || { liveItem: null, alternatives: [], variations: [] }),
                variations: vRes.variations,
              },
            }));
          })
        );
      }

      for (const prod of outOfStockNeedingAlts.slice(0, 3)) {
        extraPromises.push(
          fetchAmazonSearchAlternatives(prod.queryES, "ES", 4).then((hits) => {
            if (cancelled || hits.length === 0) return;
            setResolvedMap((prev) => {
              const cur = prev[prod.name];
              if (!cur) return prev;
              const filtered = hits
                .filter(
                  (it) => it.in_stock && !it.is_out_of_stock && it.asin !== cur.liveItem?.asin
                )
                .slice(0, 3);
              return {
                ...prev,
                [prod.name]: { ...cur, alternatives: filtered },
              };
            });
          })
        );
      }

      if (extraPromises.length > 0) {
        await Promise.all(extraPromises);
      }
    }

    loadAll();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region, productsKey]);

  const anyLivePriceES =
    region === "ES" &&
    products.some((p) => Boolean(resolvedMap[p.name]?.liveItem?.price_display));

  const latestFetchedAt = useMemo(() => {
    if (!anyLivePriceES) return null;
    for (const p of products) {
      const ts = resolvedMap[p.name]?.liveItem?.fetched_at;
      if (ts) return formatAmazonFetchedAt(ts);
    }
    return null;
  }, [anyLivePriceES, products, resolvedMap]);

  if (!products || products.length === 0) return null;

  return (
    <div className="space-y-5">
      {/* View Toggle Bar: Tarjetas / Tabla Comparativa */}
      {products.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#100d0c]/12 bg-white/80 px-4 py-2.5">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]/65">
            {products.length} productos seleccionados ·{" "}
            {region === "ES" ? "Amazon España" : "Amazon USA / Latam"}
          </span>

          <div
            role="tablist"
            aria-label="Cambiar vista de comparativa de productos"
            className="inline-flex rounded-full border border-[#100d0c]/15 bg-[#f5ede7] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-black transition-all ${
                viewMode === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8] shadow-sm"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-black transition-all ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8] shadow-sm"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        </div>
      )}

      {/* CARDS VIEW */}
      {viewMode === "cards" || products.length === 1 ? (
        <div className="space-y-6">
          {products.map((prod, idx) => {
            const state = resolvedMap[prod.name];
            return (
              <AmazonProductCard
                key={prod.name}
                product={prod}
                rankIndex={showRank ? idx : undefined}
                compact={compact}
                coordinated
                region={region}
                liveItem={state?.liveItem ?? null}
                alternatives={state?.alternatives ?? []}
                variations={state?.variations ?? []}
              />
            );
          })}
        </div>
      ) : (
        /* COMPARISON TABLE VIEW */
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="bg-[#100d0c] text-[#ece0d8]">
                <tr>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Producto</th>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Ideal para</th>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                    Grado / Formato
                  </th>
                  {anyLivePriceES && (
                    <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                      Precio Amazon.es
                    </th>
                  )}
                  <th className="px-4 py-3.5 text-right font-mono text-xs font-bold uppercase">
                    Enlace
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#100d0c]/10">
                {products.map((prod, idx) => {
                  const live = resolvedMap[prod.name]?.liveItem ?? null;
                  const img =
                    region === "ES" ? live?.image_medium_url || live?.image_large_url || null : null;
                  const showPrice = region === "ES" && Boolean(live?.price_display);
                  const directUrl = region === "ES" ? live?.detail_page_url || null : null;

                  return (
                    <tr key={prod.name} className="transition-colors hover:bg-[#faf5f2]">
                      <td className="px-4 py-4 align-middle">
                        <div className="flex items-center gap-3">
                          {img && (
                            <a
                              href={
                                directUrl ||
                                buildAmazonAffiliateUrl(
                                  {
                                    queryES: prod.queryES,
                                    queryUS: prod.queryUS,
                                    asinES: prod.asinES,
                                    asinUS: prod.asinUS,
                                  },
                                  region
                                )
                              }
                              target="_blank"
                              rel="nofollow sponsored noopener noreferrer"
                              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5"
                            >
                              <img
                                src={img}
                                alt={prod.name}
                                loading="lazy"
                                className="h-full w-full object-contain"
                              />
                            </a>
                          )}
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {showRank && (
                                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#100d0c] px-1.5 font-mono text-[10px] font-bold text-[#ece0d8]">
                                  #{idx + 1}
                                </span>
                              )}
                              {prod.badge && (
                                <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                                  {prod.badge}
                                </span>
                              )}
                            </div>
                            <p className="font-black leading-snug text-[#100d0c]">{prod.name}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 align-middle text-xs font-semibold text-[#0a2a9c]">
                        {prod.bestFor}
                      </td>

                      <td className="px-4 py-4 align-middle text-xs text-[#100d0c]/80">
                        {[prod.gradeOrType, prod.weightOrCapacity, prod.originOrMaterial]
                          .filter(Boolean)
                          .join(" · ") || "—"}
                      </td>

                      {anyLivePriceES && (
                        <td className="px-4 py-4 align-middle">
                          {showPrice && live ? (
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-baseline gap-1.5">
                                <span className="font-mono text-base font-black text-[#100d0c]">
                                  {live.price_display}
                                </span>
                                {live.list_price_display &&
                                  live.list_price_display !== live.price_display && (
                                    <span className="font-mono text-xs text-[#100d0c]/45 line-through">
                                      {live.list_price_display}
                                    </span>
                                  )}
                                {typeof live.savings_percentage === "number" &&
                                  live.savings_percentage > 0 && (
                                    <span className="rounded-full bg-[#1f7a3f] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                      -{live.savings_percentage}%
                                    </span>
                                  )}
                              </div>
                              {live.is_out_of_stock ? (
                                <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                                  Temporalmente sin stock
                                </span>
                              ) : live.in_stock ? (
                                <span className="inline-block rounded-full bg-[#1f7a3f]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[#1f7a3f]">
                                  ✓ En stock
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <span className="font-mono text-xs text-[#100d0c]/55">
                              Consultar en Amazon
                            </span>
                          )}
                        </td>
                      )}

                      <td className="px-4 py-4 text-right align-middle">
                        <AmazonButton
                          queryES={prod.queryES}
                          queryUS={prod.queryUS}
                          asinES={prod.asinES}
                          asinUS={prod.asinUS}
                          directUrl={directUrl}
                          regionOverride={region}
                          label="Ver"
                          className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-1.5 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {anyLivePriceES && latestFetchedAt && (
            <p className="px-1 text-xs text-[#100d0c]/60">
              Precios y disponibilidad de Amazon.es consultados el {latestFetchedAt}. Sujetos a
              cambios en Amazon.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
