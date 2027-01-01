"use client";

import { useEffect, useState } from "react";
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
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  rankIndex?: number;
  compact?: boolean;
  /** Optional pre-fetched data from AmazonLiveComparisonBlock to avoid duplicate requests */
  regionOverride?: AmazonRegion;
  liveItem?: AmazonLiveProduct | null;
  liveVariations?: AmazonLiveVariation[];
  liveAlternatives?: AmazonLiveProduct[];
  skipSelfFetch?: boolean;
}

export default function AmazonProductCard({
  product,
  rankIndex,
  compact = false,
  regionOverride,
  liveItem: externalLiveItem,
  liveVariations: externalVariations,
  liveAlternatives: externalAlternatives,
  skipSelfFetch = false,
}: AmazonProductCardProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonRegion>("ES");
  const [selfLiveItem, setSelfLiveItem] = useState<AmazonLiveProduct | null>(null);
  const [selfVariations, setSelfVariations] = useState<AmazonLiveVariation[]>([]);
  const [selfAlternatives, setSelfAlternatives] = useState<AmazonLiveProduct[]>([]);
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const region = regionOverride || detectedRegion;

  useEffect(() => {
    if (regionOverride) return;
    setDetectedRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setDetectedRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, [regionOverride]);

  // Self-fetch only if mounted standalone outside AmazonLiveComparisonBlock
  useEffect(() => {
    if (skipSelfFetch || region !== "ES") return;
    let cancelled = false;

    async function load() {
      const res = await fetchAmazonCreatorsBundle({
        asins: product.asinES ? [product.asinES] : [],
        searchQueries: product.asinES ? [] : [product.queryES],
        variationAsin: product.asinES,
        region: "ES",
      });
      if (cancelled) return;

      const matched =
        (product.asinES && res.items[product.asinES.toUpperCase()]) ||
        pickBestSearchMatch(res.searches[product.queryES.trim().replace(/\s+/g, " ")]);

      if (matched) {
        setSelfLiveItem(matched);

        if (res.variations.length > 1) {
          setSelfVariations(res.variations);
        } else if (matched.asin) {
          const varRes = await fetchAmazonVariations(matched.asin, "ES");
          if (!cancelled && varRes.variations.length > 1) {
            setSelfVariations(varRes.variations);
          }
        }

        if (matched.is_out_of_stock) {
          const searchList =
            res.searches[product.queryES.trim().replace(/\s+/g, " ")] || [];
          const inStockFromBundle = searchList.filter(
            (x) => x.in_stock && !x.is_out_of_stock && x.asin !== matched.asin
          );
          if (inStockFromBundle.length > 0) {
            setSelfAlternatives(inStockFromBundle.slice(0, 3));
          } else {
            const altQuery = `${product.category || "nivel medidor laser"} ${product.name.split(" ")[0]}`.trim();
            const alts = await fetchAmazonSearchAlternatives(altQuery, matched.asin, "ES");
            if (!cancelled) setSelfAlternatives(alts.slice(0, 3));
          }
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [skipSelfFetch, region, product.asinES, product.queryES, product.category, product.name]);

  const liveItem = skipSelfFetch ? (externalLiveItem ?? null) : selfLiveItem;
  const variations = skipSelfFetch ? (externalVariations || []) : selfVariations;
  const alternatives = skipSelfFetch ? (externalAlternatives || []) : selfAlternatives;

  const activeVariation =
    region === "ES" && selectedVariationAsin
      ? variations.find((v) => v.asin === selectedVariationAsin) || null
      : null;

  useEffect(() => {
    setImgFailed(false);
  }, [selectedVariationAsin, liveItem?.asin, region]);

  // Strict Hybrid Mode: ONLY display live ES data when region === "ES"
  const isLiveES = region === "ES" && Boolean(liveItem);
  const effectiveImage = isLiveES
    ? activeVariation?.image_url || liveItem?.image_large_url || liveItem?.image_medium_url || null
    : null;
  const effectivePriceDisplay = isLiveES
    ? activeVariation?.price_display || liveItem?.price_display || null
    : null;
  const effectiveListPrice = isLiveES
    ? activeVariation?.list_price_display || liveItem?.list_price_display || null
    : null;
  const effectiveSavingsPct = isLiveES
    ? activeVariation?.savings_percentage ?? liveItem?.savings_percentage ?? null
    : null;
  const effectiveInStock = isLiveES
    ? activeVariation
      ? activeVariation.in_stock
      : Boolean(liveItem?.in_stock)
    : false;
  const effectiveOutOfStock = isLiveES
    ? activeVariation
      ? activeVariation.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;
  const effectiveUrl = isLiveES
    ? activeVariation?.detail_page_url || liveItem?.detail_page_url || null
    : null;

  const hasVerifiedLivePrice = isLiveES && Boolean(effectivePriceDisplay) && !effectiveOutOfStock;
  const fetchedAtLabel = isLiveES ? formatFetchedAtEs(liveItem?.fetched_at) : null;

  return (
    <article
      data-reveal=""
      className="group rounded-3xl border border-[#100d0c]/15 bg-white/90 p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/45 hover:shadow-xl sm:p-7"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* HD Product Photo in Clean White Frame (ES live) */}
        {effectiveImage && !imgFailed && (
          <a
            href={effectiveUrl || undefined}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="flex h-40 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/12 bg-white p-3 transition-transform duration-300 hover:scale-[1.02] sm:h-40 sm:w-40"
            aria-label={`Ver ${product.name} en Amazon España`}
          >
            <img
              src={effectiveImage}
              alt={product.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="max-h-full max-w-full object-contain"
            />
          </a>
        )}

        <div className="min-w-0 flex-1">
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
                {hasVerifiedLivePrice && effectiveInStock && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/12 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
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

            {/* Live ES Price Block (Strict Hybrid Mode: NEVER shown in US or live:false) */}
            {hasVerifiedLivePrice && (
              <div className="flex flex-col items-start rounded-2xl border border-[#100d0c]/10 bg-[#faf6f3] px-4 py-2.5 sm:items-end">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                    {effectivePriceDisplay}
                  </span>
                  {effectiveListPrice && effectiveListPrice !== effectivePriceDisplay && (
                    <span className="text-xs font-semibold text-[#100d0c]/50 line-through">
                      {effectiveListPrice}
                    </span>
                  )}
                  {effectiveSavingsPct && effectiveSavingsPct > 0 && (
                    <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-black text-white">
                      -{effectiveSavingsPct}%
                    </span>
                  )}
                </div>
                <span className="mt-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                  ✓ En stock · Amazon.es
                </span>
              </div>
            )}
          </div>

          {/* Interactive GetVariations Selector (ES live when variations.length > 1) */}
          {isLiveES && variations.length > 1 && (
            <div className="mt-4 rounded-2xl border border-[#100d0c]/10 bg-[#faf6f3] p-3">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/65">
                Versiones / Kits disponibles en Amazon.es:
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.slice(0, 6).map((v) => {
                  const isActive = (activeVariation?.asin || liveItem?.asin) === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVariationAsin(v.asin)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-all ${
                        isActive
                          ? "border-[#c8101a] bg-[#c8101a] text-white shadow-sm"
                          : v.is_out_of_stock
                            ? "border-[#100d0c]/15 bg-white/60 text-[#100d0c]/45 line-through hover:border-[#100d0c]/30"
                            : "border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      <span className="max-w-[160px] truncate">{v.label}</span>
                      {v.price_display && !v.is_out_of_stock && (
                        <span
                          className={`font-mono text-[10px] ${
                            isActive ? "text-white/90" : "text-[#0a2a9c]"
                          }`}
                        >
                          {v.price_display}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Out of Stock Amber Alert + Automatic In-Stock Alternatives */}
          {isLiveES && effectiveOutOfStock && (
            <div className="mt-4 rounded-2xl border border-amber-400/70 bg-amber-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs font-black uppercase tracking-wider text-amber-900">
                  ⚠ Temporalmente sin stock en Amazon España
                </p>
                <span className="text-[11px] font-semibold text-amber-800">
                  Disponibilidad sujeta a reposición
                </span>
              </div>

              {alternatives.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-amber-300/60 pt-3">
                  <p className="text-xs font-bold text-amber-950">
                    Alternativas similares en stock ahora en Amazon.es:
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {alternatives.slice(0, 2).map((alt) => (
                      <a
                        key={alt.asin}
                        href={alt.detail_page_url || `https://www.amazon.es/dp/${alt.asin}?tag=charlielingan-21`}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="flex items-center gap-3 rounded-xl border border-amber-300/70 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                      >
                        {(alt.image_medium_url || alt.image_large_url) && (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1">
                            <img
                              src={alt.image_medium_url || alt.image_large_url || ""}
                              alt={alt.title || "Alternativa láser en stock"}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-xs font-bold text-[#100d0c]">
                            {alt.title || alt.asin}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            {alt.price_display && (
                              <span className="font-mono text-xs font-black text-[#c8101a]">
                                {alt.price_display}
                              </span>
                            )}
                            <span className="font-mono text-[10px] font-bold text-emerald-700">
                              ✓ En stock
                            </span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {(product.rangeSpec || product.precisionSpec || product.beamSpec || product.powerSpec) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.rangeSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Alcance: {product.rangeSpec}
            </span>
          )}
          {product.precisionSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Precisión: {product.precisionSpec}
            </span>
          )}
          {product.beamSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Haz: {product.beamSpec}
            </span>
          )}
          {product.powerSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Energía: {product.powerSpec}
            </span>
          )}
        </div>
      )}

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
            <div className="rounded-2xl bg-[#0a2a9c]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                Puntos fuertes
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.pros.map((pro) => (
                  <li key={pro} className="flex gap-2">
                    <span className="font-black text-[#0a2a9c]">✓</span>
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
        <span className="text-[11px] leading-snug text-[#100d0c]/60">
          {hasVerifiedLivePrice && fetchedAtLabel
            ? `Precio y disponibilidad en Amazon.es comprobados el ${fetchedAtLabel} (sujetos a cambios).`
            : "Enlace directo geolocalizado · Comprueba disponibilidad y precio actualizado en Amazon."}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={activeVariation?.asin || liveItem?.asin || product.asinES}
          asinUS={product.asinUS}
          liveUrl={effectiveUrl}
          priceDisplay={effectivePriceDisplay}
          isLiveES={isLiveES}
          isOutOfStock={effectiveOutOfStock}
          regionOverride={region}
          label="Ver oferta"
        />
      </div>
    </article>
  );
}
