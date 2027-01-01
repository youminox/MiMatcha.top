import { AMAZON_TAG_ES, type AmazonRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  live: boolean;
  country: AmazonRegion;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonVariation[];
  reason?: string;
}

export interface FetchAmazonBundleParams {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonRegion;
  partnerTag?: string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const MEMORY_TTL_MS = 10 * 60 * 1000;
const ASIN_RE = /^[A-Z0-9]{10}$/;
const MAX_SEARCH_QUERIES_PER_CALL = 6;
const MAX_ASINS_PER_CALL = 10;

const itemCache = new Map<string, CacheEntry<AmazonLiveItem | null>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveItem[]>>();
const variationCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonVariation[] }>
>();
const inFlightRequests = new Map<string, Promise<unknown>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const entry = map.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    map.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  map.set(key, { value, expiresAt: Date.now() + MEMORY_TTL_MS });
}

function dedupePromise<T>(key: string, factory: () => Promise<T>): Promise<T> {
  const existing = inFlightRequests.get(key) as Promise<T> | undefined;
  if (existing) return existing;
  const p = factory().finally(() => {
    inFlightRequests.delete(key);
  });
  inFlightRequests.set(key, p);
  return p;
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

async function postAmazonProducts(
  payload: Record<string, unknown>,
  timeoutMs = 8000
): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    return data && data.ok ? data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchAmazonBundle(
  params: FetchAmazonBundleParams
): Promise<AmazonBundleResult> {
  const country: AmazonRegion = params.country === "US" ? "US" : "ES";

  // Strict Hybrid Mode: Creators API live data is exclusively enabled for Amazon ES.
  if (country !== "ES") {
    return {
      live: false,
      country,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
    };
  }

  const partnerTag = params.partnerTag || AMAZON_TAG_ES;
  const cleanAsins = Array.from(
    new Set(
      (params.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );
  const cleanQueries = Array.from(
    new Set((params.searchQueries || []).map((q) => String(q || "").trim()).filter(Boolean))
  );
  const cleanVariationAsin =
    params.variationAsin && ASIN_RE.test(params.variationAsin.trim().toUpperCase())
      ? params.variationAsin.trim().toUpperCase()
      : "";

  const items: Record<string, AmazonLiveItem> = {};
  const searches: Record<string, AmazonLiveItem[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonVariation[] = [];
  let reason: string | undefined;

  const missingAsins: string[] = [];
  for (const asin of cleanAsins) {
    const cached = getCached(itemCache, `${partnerTag}:${asin}`);
    if (cached !== undefined) {
      if (cached) items[asin] = cached;
    } else {
      missingAsins.push(asin);
    }
  }

  const missingQueries: string[] = [];
  for (const q of cleanQueries) {
    const cached = getCached(searchCache, `${partnerTag}:${q.toLowerCase()}`);
    if (cached !== undefined) {
      searches[q] = cached;
    } else {
      missingQueries.push(q);
    }
  }

  let needVariation = false;
  if (cleanVariationAsin) {
    const cachedVar = getCached(variationCache, `${partnerTag}:${cleanVariationAsin}`);
    if (cachedVar !== undefined) {
      dimensions = cachedVar.dimensions;
      variations = cachedVar.variations;
    } else {
      needVariation = true;
    }
  }

  const asinChunks = chunkArray(missingAsins, MAX_ASINS_PER_CALL);
  const queryChunks = chunkArray(missingQueries, MAX_SEARCH_QUERIES_PER_CALL);
  const batchCount = Math.max(asinChunks.length, queryChunks.length, needVariation ? 1 : 0);

  if (batchCount > 0) {
    const batchPromises: Promise<void>[] = [];

    for (let i = 0; i < batchCount; i++) {
      const batchAsins = asinChunks[i] || [];
      const batchQueries = queryChunks[i] || [];
      const batchVarAsin = i === 0 && needVariation ? cleanVariationAsin : "";

      const dedupeKey = `bundle:${partnerTag}:${batchAsins.join(",")}:${batchQueries
        .map((q) => q.toLowerCase())
        .join("|")}:${batchVarAsin}`;

      batchPromises.push(
        dedupePromise(dedupeKey, () =>
          postAmazonProducts({
            action: "bundle",
            country: "ES",
            partner_tag: partnerTag,
            ...(batchAsins.length > 0 ? { asins: batchAsins } : {}),
            ...(batchQueries.length > 0 ? { search_queries: batchQueries } : {}),
            ...(batchVarAsin ? { variation_asin: batchVarAsin } : {}),
          })
        ).then((data) => {
          if (!data) return;
          if (!reason && typeof data.reason === "string") reason = data.reason;

          const returnedItems = (data.items || {}) as Record<string, AmazonLiveItem>;
          for (const asin of batchAsins) {
            const found = returnedItems[asin] || null;
            setCached(itemCache, `${partnerTag}:${asin}`, found);
            if (found) items[asin] = found;
          }

          const returnedSearches = (data.searches || {}) as Record<string, AmazonLiveItem[]>;
          for (const q of batchQueries) {
            const list = Array.isArray(returnedSearches[q]) ? returnedSearches[q] : [];
            setCached(searchCache, `${partnerTag}:${q.toLowerCase()}`, list);
            searches[q] = list;
            for (const it of list) {
              if (it?.asin) {
                setCached(itemCache, `${partnerTag}:${it.asin}`, it);
              }
            }
          }

          if (batchVarAsin) {
            const vList = Array.isArray(data.variations)
              ? (data.variations as AmazonVariation[])
              : [];
            const dList = Array.isArray(data.dimensions)
              ? (data.dimensions as string[])
              : [];
            setCached(variationCache, `${partnerTag}:${batchVarAsin}`, {
              dimensions: dList,
              variations: vList,
            });
            dimensions = dList;
            variations = vList;
          }
        })
      );
    }

    await Promise.all(batchPromises);
  }

  const hasAnyLive =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((arr) => arr.length > 0) ||
    variations.length > 0;

  return {
    live: hasAnyLive,
    country,
    items,
    searches,
    dimensions,
    variations,
    reason: hasAnyLive ? undefined : reason,
  };
}

export async function fetchAmazonVariations(
  asin: string,
  country: AmazonRegion = "ES",
  partnerTag: string = AMAZON_TAG_ES
): Promise<{ dimensions: string[]; variations: AmazonVariation[] }> {
  if (country !== "ES") return { dimensions: [], variations: [] };
  const cleanAsin = String(asin || "").trim().toUpperCase();
  if (!ASIN_RE.test(cleanAsin)) return { dimensions: [], variations: [] };

  const cacheKey = `${partnerTag}:${cleanAsin}`;
  const cached = getCached(variationCache, cacheKey);
  if (cached !== undefined) return cached;

  return dedupePromise(`variations:${cacheKey}`, async () => {
    const data = await postAmazonProducts({
      action: "variations",
      country: "ES",
      partner_tag: partnerTag,
      asin: cleanAsin,
    });
    const result = {
      dimensions: Array.isArray(data?.dimensions) ? (data.dimensions as string[]) : [],
      variations: Array.isArray(data?.variations) ? (data.variations as AmazonVariation[]) : [],
    };
    setCached(variationCache, cacheKey, result);
    return result;
  });
}

export async function fetchAmazonSearchAlternatives(
  keywords: string,
  country: AmazonRegion = "ES",
  limit = 3,
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonLiveItem[]> {
  if (country !== "ES") return [];
  const cleanQ = String(keywords || "").trim();
  if (!cleanQ) return [];

  const cacheKey = `${partnerTag}:${cleanQ.toLowerCase()}`;
  const cached = getCached(searchCache, cacheKey);
  if (cached !== undefined) return cached.slice(0, limit);

  return dedupePromise(`search:${cacheKey}`, async () => {
    const data = await postAmazonProducts({
      action: "search",
      country: "ES",
      partner_tag: partnerTag,
      keywords: cleanQ,
      limit,
    });
    const list = Array.isArray(data?.results) ? (data.results as AmazonLiveItem[]) : [];
    setCached(searchCache, cacheKey, list);
    return list.slice(0, limit);
  });
}

export function pickPrimarySearchItem(items?: AmazonLiveItem[]): AmazonLiveItem | null {
  if (!Array.isArray(items) || items.length === 0) return null;
  const inStockWithPrice = items.find((i) => i.in_stock && !i.is_out_of_stock && i.price_display);
  if (inStockWithPrice) return inStockWithPrice;
  const inStock = items.find((i) => i.in_stock && !i.is_out_of_stock);
  return inStock || items[0] || null;
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return null;
  }
}
