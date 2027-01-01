"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonCreatorsBundle,
  fetchAmazonSearchAlternatives,
  fetchAmazonVariations,
  formatFetchedAtEs,
  pickBestSearchMatch,
  type AmazonLiveProduct,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import AmazonProductCard from "@/components/AmazonProductCard";
import AmazonButton from "@/components/AmazonButton";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  compact?: boolean;
  showRank?: boolean;
  sectionTitle?: string;
}

function normalizeQuery(q: string): string {
  return q.trim().replace(/\s+/g, " ");
}

export default function AmazonLiveComparisonBlock({
  products,
  compact = false,
  showRank = true,
  sectionTitle,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [liveByProduct, setLiveByProduct] = useState<Record<string, AmazonLiveProduct | null>>({});
  const [variationsByProduct, setVariationsByProduct] = useState<
    Record<string, AmazonLiveVariation[]>
  >({});
  const [alternativesByProduct, setAlternativesByProduct] = useState<
    Record<string, AmazonLiveProduct[]>
  >({});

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
    () => products.map((p) => `${p.name}|${p.asinES || ""}|${p.queryES}`).join("||"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) {
      setLiveByProduct({});
      setVariationsByProduct({});
      setAlternativesByProduct({});
      return;
    }

    let cancelled = false;

    async function loadLiveProducts() {
      const asins = products
        .map((p) => p.asinES)
        .filter((a): a is string => Boolean(a));
      const searchQueries = products
        .filter((p) => !p.asinES && Boolean(p.queryES))
        .map((p) => normalizeQuery(p.queryES));

      const bundle = await fetchAmazonCreatorsBundle({
        asins,
        searchQueries,
        variationAsin: asins[0],
        region: "ES",
      });
      if (cancelled) return;

      const matchedMap: Record<string, AmazonLiveProduct | null> = {};
      const altMap: Record<string, AmazonLiveProduct[]> = {};
      const varMap: Record<string, AmazonLiveVariation[]> = {};

      for (const prod of products) {
        const normQ = normalizeQuery(prod.queryES);
        const searchList = bundle.searches[normQ] || [];
        const matched =
          (prod.asinES && bundle.items[prod.asinES.toUpperCase()]) ||
          pickBestSearchMatch(searchList);

        matchedMap[prod.name] = matched;

        if (matched?.is_out_of_stock) {
          const inStockSiblings = searchList.filter(
            (x) => x.in_stock && !x.is_out_of_stock && x.asin !== matched.asin
          );
          if (inStockSiblings.length > 0) {
            altMap[prod.name] = inStockSiblings.slice(0, 3);
          }
        }
      }

      if (asins[0] && bundle.variations.length > 1) {
        const firstProd = products.find(
          (p) => p.asinES?.toUpperCase() === asins[0].toUpperCase()
        );
        if (firstProd) {
          varMap[firstProd.name] = bundle.variations;
        }
      }

      setLiveByProduct(matchedMap);
      setAlternativesByProduct(altMap);
      setVariationsByProduct(varMap);

      // Fetch variations lazily for up to 3 resolved ASINs + fallback alternatives for out-of-stock items
      const varPromises: Promise<void>[] = [];
      let varCount = Object.keys(varMap).length;

      for (const prod of products) {
        const matched = matchedMap[prod.name];
        if (!matched?.asin) continue;

        if (!varMap[prod.name] && varCount < 3) {
          varCount++;
          varPromises.push(
            fetchAmazonVariations(matched.asin, "ES").then((vRes) => {
              if (!cancelled && vRes.variations.length > 1) {
                setVariationsByProduct((prev) => ({
                  ...prev,
                  [prod.name]: vRes.variations,
                }));
              }
            })
          );
        }

        if (matched.is_out_of_stock && (!altMap[prod.name] || altMap[prod.name].length === 0)) {
          const fallbackQuery = `${prod.category || "nivel medidor laser"} ${prod.name.split(" ")[0]}`.trim();
          varPromises.push(
            fetchAmazonSearchAlternatives(fallbackQuery, matched.asin, "ES").then((alts) => {
              if (!cancelled && alts.length > 0) {
                setAlternativesByProduct((prev) => ({
                  ...prev,
                  [prod.name]: alts.slice(0, 3),
                }));
              }
            })
          );
        }
      }

      if (varPromises.length > 0) {
        await Promise.all(varPromises);
      }
    }

    loadLiveProducts();
    return () => {
      cancelled = true;
    };
  }, [region, productsKey, products]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    const timestamps = Object.values(liveByProduct)
      .filter((item): item is AmazonLiveProduct => Boolean(item && item.price_display && item.fetched_at))
      .map((item) => item.fetched_at)
      .sort()
      .reverse();
    return timestamps[0] ? formatFetchedAtEs(timestamps[0]) : null;
  }, [region, liveByProduct]);

  const canToggleTable = products.length >= 2;

  return (
    <div className="space-y-6">
      {(sectionTitle || canToggleTable) && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          {sectionTitle && <h2 className="ravel-h text-3xl sm:text-4xl">{sectionTitle}</h2>}

          {canToggleTable && (
            <div
              role="tablist"
              aria-label="Cambiar vista de productos"
              className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/15 bg-white/90 p-1 shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                className={`rounded-full px-4 py-1.5 font-mono text-xs font-bold transition-colors ${
                  viewMode === "cards"
                    ? "bg-[#100d0c] text-[#ece0d8]"
                    : "text-[#100d0c]/75 hover:text-[#c8101a]"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={`rounded-full px-4 py-1.5 font-mono text-xs font-bold transition-colors ${
                  viewMode === "table"
                    ? "bg-[#100d0c] text-[#ece0d8]"
                    : "text-[#100d0c]/75 hover:text-[#c8101a]"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          )}
        </div>
      )}

      {viewMode === "cards" || !canToggleTable ? (
        <div className="space-y-6">
          {products.map((prod, idx) => (
            <AmazonProductCard
              key={prod.name}
              product={prod}
              rankIndex={showRank ? idx : undefined}
              compact={compact}
              regionOverride={region}
              liveItem={liveByProduct[prod.name] ?? null}
              liveVariations={variationsByProduct[prod.name] || []}
              liveAlternatives={alternativesByProduct[prod.name] || []}
              skipSelfFetch
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead className="bg-[#100d0c] text-[#ece0d8]">
              <tr>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Modelo</th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                  Especificaciones Clave
                </th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Ideal para</th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                  {region === "ES" ? "Amazon.es" : "Disponibilidad"}
                </th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#100d0c]/10">
              {products.map((prod, idx) => {
                const live = region === "ES" ? liveByProduct[prod.name] : null;
                const hasLivePrice = Boolean(live && live.price_display && !live.is_out_of_stock);
                const imgUrl =
                  region === "ES"
                    ? live?.image_medium_url || live?.image_large_url || null
                    : null;

                return (
                  <tr key={prod.name} className="align-middle hover:bg-[#faf6f3]">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {imgUrl && (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                            <img
                              src={imgUrl}
                              alt={prod.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {showRank && (
                              <span className="rounded-full bg-[#100d0c] px-2 py-0.5 font-mono text-[10px] font-bold text-[#ece0d8]">
                                #{idx + 1}
                              </span>
                            )}
                            {prod.badge && (
                              <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[10px] font-bold text-[#c8101a]">
                                {prod.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-black text-[#100d0c]">{prod.name}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs text-[#100d0c]/85">
                      <div className="space-y-1 font-mono">
                        {prod.rangeSpec && <div>Alcance: {prod.rangeSpec}</div>}
                        {prod.precisionSpec && <div>Precisión: {prod.precisionSpec}</div>}
                        {prod.beamSpec && <div>Haz: {prod.beamSpec}</div>}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs leading-relaxed text-[#100d0c]/80">
                      {prod.bestFor}
                    </td>

                    <td className="px-4 py-4">
                      {hasLivePrice && live ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="text-base font-black text-[#100d0c]">
                              {live.price_display}
                            </span>
                            {live.list_price_display &&
                              live.list_price_display !== live.price_display && (
                                <span className="text-[11px] text-[#100d0c]/50 line-through">
                                  {live.list_price_display}
                                </span>
                              )}
                            {live.savings_percentage && live.savings_percentage > 0 && (
                              <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                                -{live.savings_percentage}%
                              </span>
                            )}
                          </div>
                          <span className="inline-block font-mono text-[10px] font-bold text-emerald-800">
                            ✓ En stock
                          </span>
                        </div>
                      ) : region === "ES" && live?.is_out_of_stock ? (
                        <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 font-mono text-[10px] font-bold text-amber-900">
                          Temporalmente sin stock
                        </span>
                      ) : (
                        <span className="font-mono text-xs font-semibold text-[#100d0c]/60">
                          Consultar en Amazon
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <AmazonButton
                        queryES={prod.queryES}
                        queryUS={prod.queryUS}
                        asinES={live?.asin || prod.asinES}
                        asinUS={prod.asinUS}
                        liveUrl={live?.detail_page_url}
                        priceDisplay={null}
                        isLiveES={Boolean(live)}
                        isOutOfStock={Boolean(live?.is_out_of_stock)}
                        regionOverride={region}
                        label="Ver oferta"
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {region === "ES" && latestFetchedAt && (
        <p className="text-[11px] leading-relaxed text-[#100d0c]/60">
          Precios y disponibilidad de Amazon España actualizados el{" "}
          <strong>{latestFetchedAt}</strong> (hora peninsular). Los precios y el stock pueden
          variar; el importe final mostrado en Amazon.es en el momento de la compra prevalece.
        </p>
      )}
    </div>
  );
}
