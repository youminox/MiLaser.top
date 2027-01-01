"use client";

import { AMAZON_TAG_ES, type AmazonRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveProduct {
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

export interface AmazonLiveVariation {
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
  ok: boolean;
  live: boolean;
  country: AmazonRegion;
  partner_tag: string;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
  reason?: string;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const CLIENT_CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_ASINS_PER_CALL = 10;
const MAX_SEARCHES_PER_CALL = 6;
const ASIN_RE = /^[A-Z0-9]{10}$/;

const itemCache = new Map<string, CacheEntry<AmazonLiveProduct>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveProduct[]>>();
const variationCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonLiveVariation[] }>
>();
const inFlightBundles = new Map<string, Promise<AmazonBundleResult>>();

function isFresh<T>(entry?: CacheEntry<T>): entry is CacheEntry<T> {
  return Boolean(entry && entry.expiresAt > Date.now());
}

function normalizeQuery(q: string): string {
  return q.trim().replace(/\s+/g, " ");
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

async function postBundleChunk(payload: {
  asins: string[];
  searchQueries: string[];
  variationAsin?: string;
  partnerTag: string;
}): Promise<AmazonBundleResult> {
  const dedupeKey = JSON.stringify({
    a: payload.asins,
    q: payload.searchQueries,
    v: payload.variationAsin || "",
    t: payload.partnerTag,
  });

  const existing = inFlightBundles.get(dedupeKey);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonBundleResult> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country: "ES",
          partner_tag: payload.partnerTag,
          asins: payload.asins,
          search_queries: payload.searchQueries,
          variation_asin: payload.variationAsin || undefined,
        }),
      });

      if (!res.ok) {
        return {
          ok: false,
          live: false,
          country: "ES",
          partner_tag: payload.partnerTag,
          items: {},
          searches: {},
          dimensions: [],
          variations: [],
          reason: `http_${res.status}`,
        };
      }

      const data = (await res.json()) as Partial<AmazonBundleResult>;
      const now = Date.now();
      const ttl = now + CLIENT_CACHE_TTL_MS;

      const items: Record<string, AmazonLiveProduct> = data.items || {};
      const searches: Record<string, AmazonLiveProduct[]> = data.searches || {};
      const dimensions: string[] = Array.isArray(data.dimensions) ? data.dimensions : [];
      const variations: AmazonLiveVariation[] = Array.isArray(data.variations)
        ? data.variations
        : [];

      for (const [asin, item] of Object.entries(items)) {
        itemCache.set(`ES:${payload.partnerTag}:${asin.toUpperCase()}`, {
          value: item,
          expiresAt: ttl,
        });
      }

      for (const [query, list] of Object.entries(searches)) {
        const cleanQ = normalizeQuery(query);
        searchCache.set(`ES:${payload.partnerTag}:${cleanQ.toLowerCase()}`, {
          value: Array.isArray(list) ? list : [],
          expiresAt: ttl,
        });
        if (Array.isArray(list)) {
          for (const item of list) {
            if (item?.asin) {
              itemCache.set(`ES:${payload.partnerTag}:${item.asin.toUpperCase()}`, {
                value: item,
                expiresAt: ttl,
              });
            }
          }
        }
      }

      if (payload.variationAsin && ASIN_RE.test(payload.variationAsin)) {
        variationCache.set(`ES:${payload.partnerTag}:${payload.variationAsin}`, {
          value: { dimensions, variations },
          expiresAt: ttl,
        });
      }

      return {
        ok: Boolean(data.ok),
        live: Boolean(data.live),
        country: "ES",
        partner_tag: data.partner_tag || payload.partnerTag,
        items,
        searches,
        dimensions,
        variations,
        reason: data.reason,
      };
    } catch {
      return {
        ok: false,
        live: false,
        country: "ES",
        partner_tag: payload.partnerTag,
        items: {},
        searches: {},
        dimensions: [],
        variations: [],
        reason: "network_error",
      };
    } finally {
      inFlightBundles.delete(dedupeKey);
    }
  })();

  inFlightBundles.set(dedupeKey, promise);
  return promise;
}

export interface FetchBundleParams {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  region?: AmazonRegion;
  partnerTag?: string;
}

/**
 * Fetches live Amazon ES product data, search matches, and variations using
 * deduplicated in-memory caching and automatic chunking (max 6 search_queries
 * and 10 ASINs per bundle request).
 * Strictly returns live:false for US region (Hybrid Mode compliance).
 */
export async function fetchAmazonCreatorsBundle({
  asins = [],
  searchQueries = [],
  variationAsin,
  region = "ES",
  partnerTag = AMAZON_TAG_ES,
}: FetchBundleParams): Promise<AmazonBundleResult> {
  if (region !== "ES") {
    return {
      ok: true,
      live: false,
      country: region,
      partner_tag: partnerTag,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
    };
  }

  const cleanAsins = Array.from(
    new Set(
      asins
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );
  const cleanQueries = Array.from(
    new Set(searchQueries.map((q) => normalizeQuery(String(q || ""))).filter(Boolean))
  );
  const cleanVarAsin =
    variationAsin && ASIN_RE.test(variationAsin.trim().toUpperCase())
      ? variationAsin.trim().toUpperCase()
      : undefined;

  const items: Record<string, AmazonLiveProduct> = {};
  const searches: Record<string, AmazonLiveProduct[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonLiveVariation[] = [];

  const missingAsins: string[] = [];
  for (const asin of cleanAsins) {
    const cached = itemCache.get(`ES:${partnerTag}:${asin}`);
    if (isFresh(cached)) {
      items[asin] = cached.value;
    } else {
      missingAsins.push(asin);
    }
  }

  const missingQueries: string[] = [];
  for (const q of cleanQueries) {
    const cached = searchCache.get(`ES:${partnerTag}:${q.toLowerCase()}`);
    if (isFresh(cached)) {
      searches[q] = cached.value;
    } else {
      missingQueries.push(q);
    }
  }

  let needVarAsin = cleanVarAsin;
  if (cleanVarAsin) {
    const cachedVar = variationCache.get(`ES:${partnerTag}:${cleanVarAsin}`);
    if (isFresh(cachedVar)) {
      dimensions = cachedVar.value.dimensions;
      variations = cachedVar.value.variations;
      needVarAsin = undefined;
    }
  }

  if (missingAsins.length > 0 || missingQueries.length > 0 || needVarAsin) {
    const asinChunks = chunkArray(missingAsins, MAX_ASINS_PER_CALL);
    const queryChunks = chunkArray(missingQueries, MAX_SEARCHES_PER_CALL);
    const totalCalls = Math.max(asinChunks.length, queryChunks.length, needVarAsin ? 1 : 0);

    const calls: Promise<AmazonBundleResult>[] = [];
    for (let i = 0; i < totalCalls; i++) {
      calls.push(
        postBundleChunk({
          asins: asinChunks[i] || [],
          searchQueries: queryChunks[i] || [],
          variationAsin: i === 0 ? needVarAsin : undefined,
          partnerTag,
        })
      );
    }

    const results = await Promise.all(calls);
    for (const r of results) {
      Object.assign(items, r.items);
      for (const [q, list] of Object.entries(r.searches)) {
        searches[q] = list;
      }
      if (r.variations.length > 0) {
        variations = r.variations;
        dimensions = r.dimensions;
      }
    }
  }

  const hasLive =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((list) => list.length > 0) ||
    variations.length > 0;

  return {
    ok: true,
    live: hasLive,
    country: "ES",
    partner_tag: partnerTag,
    items,
    searches,
    dimensions,
    variations,
  };
}

export async function fetchAmazonVariations(
  asin: string,
  region: AmazonRegion = "ES"
): Promise<{ dimensions: string[]; variations: AmazonLiveVariation[] }> {
  if (region !== "ES") return { dimensions: [], variations: [] };
  const clean = asin.trim().toUpperCase();
  if (!ASIN_RE.test(clean)) return { dimensions: [], variations: [] };
  const res = await fetchAmazonCreatorsBundle({
    variationAsin: clean,
    region: "ES",
  });
  return { dimensions: res.dimensions, variations: res.variations };
}

export async function fetchAmazonSearchAlternatives(
  query: string,
  excludeAsin?: string,
  region: AmazonRegion = "ES"
): Promise<AmazonLiveProduct[]> {
  if (region !== "ES" || !query.trim()) return [];
  const res = await fetchAmazonCreatorsBundle({
    searchQueries: [query],
    region: "ES",
  });
  const list = res.searches[normalizeQuery(query)] || [];
  const exclude = (excludeAsin || "").trim().toUpperCase();
  return list.filter(
    (item) =>
      item.in_stock &&
      !item.is_out_of_stock &&
      item.asin.toUpperCase() !== exclude
  );
}

export function pickBestSearchMatch(
  results: AmazonLiveProduct[] | undefined
): AmazonLiveProduct | null {
  if (!results || results.length === 0) return null;
  const inStockWithPrice = results.find((r) => r.in_stock && !r.is_out_of_stock && r.price_display);
  if (inStockWithPrice) return inStockWithPrice;
  const inStock = results.find((r) => r.in_stock && !r.is_out_of_stock);
  if (inStock) return inStock;
  return results[0] || null;
}

export function formatFetchedAtEs(iso?: string | null): string | null {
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
      timeZone: "Europe/Madrid",
    }).format(d);
  } catch {
    return null;
  }
}
