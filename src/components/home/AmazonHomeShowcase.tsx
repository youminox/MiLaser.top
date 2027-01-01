"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonCreatorsBundle,
  formatFetchedAtEs,
  pickBestSearchMatch,
  type AmazonLiveProduct,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface ShowcaseLaserItem {
  id: string;
  name: string;
  badge: string;
  categoryLabel: string;
  specs: string;
  bestFor: string;
  reviewSlug: string;
  queryES: string;
  queryUS: string;
}

const FLAGSHIP_LASERS: ShowcaseLaserItem[] = [
  {
    id: "bosch-glm-50-27-cg",
    name: "Bosch Professional GLM 50-27 CG",
    badge: "Top Medidor Verde",
    categoryLabel: "Medidor Distancia · 50 m",
    specs: "±1,5 mm ISO · Láser Verde 515 nm · IP65 · Bluetooth",
    bestFor: "Obra interior luminosa, reformas y planos con app MeasureOn.",
    reviewSlug: "bosch-glm-50-27-cg-analisis-opiniones",
    queryES: "Bosch Professional GLM 50-27 CG",
    queryUS: "Bosch GLM165-27CG Green Laser Measure",
  },
  {
    id: "leica-disto-d2",
    name: "Leica DISTO D2",
    badge: "Referencia 100 m",
    categoryLabel: "Distanciómetro · 100 m",
    specs: "±1,5 mm ISO · Pieza final inteligente · Bluetooth DISTO Plan",
    bestFor: "Arquitectos, tasadores e interioristas que miden desde esquinas.",
    reviewSlug: "leica-disto-d2-analisis-opiniones",
    queryES: "Leica DISTO D2 medidor laser",
    queryUS: "Leica DISTO D2 Laser Distance Measure",
  },
  {
    id: "huepar-b03cg",
    name: "Huepar B03CG (3×360°)",
    badge: "Calidad-Precio 3D",
    categoryLabel: "Nivel 360° · 12 Líneas",
    specs: "3×360° Verde Osram · Li-Ion 5200 mAh USB-C · Modo pulso",
    bestFor: "Pladur, falsos techos y reformas completas con gran autonomía.",
    reviewSlug: "huepar-b03cg-analisis-opiniones",
    queryES: "Huepar B03CG nivel laser 360",
    queryUS: "Huepar B03CG 3x360 Green Laser Level",
  },
  {
    id: "bosch-gll-3-80-cg",
    name: "Bosch Professional GLL 3-80 CG",
    badge: "Pro Obra 3×360°",
    categoryLabel: "Nivel 360° · 120 m rec.",
    specs: "±0,2 mm/m · CAL Guard · Dual Power 12V Li-Ion / AA",
    bestFor: "Constructoras y tabiquería de alta exigencia con máxima precisión.",
    reviewSlug: "bosch-gll-3-80-cg-analisis-opiniones",
    queryES: "Bosch Professional GLL 3-80 CG",
    queryUS: "Bosch GLL3-330CG 360 Green Beam 3-Plane Laser",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [liveMap, setLiveMap] = useState<Record<string, AmazonLiveProduct | null>>({});
  const [altMap, setAltMap] = useState<Record<string, AmazonLiveProduct[]>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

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
    fetchAmazonCreatorsBundle({
      searchQueries: FLAGSHIP_LASERS.map((p) => p.queryES),
      region: "ES",
    }).then((bundle) => {
      if (cancelled) return;
      const nextLive: Record<string, AmazonLiveProduct | null> = {};
      const nextAlts: Record<string, AmazonLiveProduct[]> = {};

      for (const item of FLAGSHIP_LASERS) {
        const list = bundle.searches[item.queryES] || [];
        const matched = pickBestSearchMatch(list);
        nextLive[item.id] = matched;
        if (matched?.is_out_of_stock) {
          nextAlts[item.id] = list
            .filter((x) => x.in_stock && !x.is_out_of_stock && x.asin !== matched.asin)
            .slice(0, 2);
        }
      }

      setLiveMap(nextLive);
      setAltMap(nextAlts);
    });

    return () => {
      cancelled = true;
    };
  }, [region]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    const stamps = Object.values(liveMap)
      .filter((x): x is AmazonLiveProduct => Boolean(x && x.price_display && x.fetched_at))
      .map((x) => x.fetched_at)
      .sort()
      .reverse();
    return stamps[0] ? formatFetchedAtEs(stamps[0]) : null;
  }, [region, liveMap]);

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              {region === "ES"
                ? "Selección Estrella · Amazon España en Directo"
                : "Selección Estrella · Amazon USA / Latam"}
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Equipos láser más recomendados.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Los 4 medidores y niveles 360° mejor valorados de nuestra guía técnica en obra y
              reformas, con acceso directo a su análisis completo y disponibilidad en Amazon.
            </p>
          </div>
          <Link href="/comparador-laser/" className="more">
            Filtrar +30 modelos →
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FLAGSHIP_LASERS.map((item) => {
            const live = region === "ES" ? liveMap[item.id] : null;
            const imgUrl =
              region === "ES" && !failedImages[item.id]
                ? live?.image_large_url || live?.image_medium_url || null
                : null;
            const hasLivePrice = Boolean(
              region === "ES" && live && live.price_display && !live.is_out_of_stock
            );
            const isOutOfStock = Boolean(region === "ES" && live?.is_out_of_stock);
            const alts = altMap[item.id] || [];

            return (
              <article
                key={item.id}
                data-reveal=""
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
              >
                {imgUrl && (
                  <a
                    href={live?.detail_page_url || undefined}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="mb-4 flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3"
                  >
                    <img
                      src={imgUrl}
                      alt={item.name}
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </a>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                    {item.badge}
                  </span>
                  {hasLivePrice && live?.in_stock && (
                    <span className="font-mono text-[10px] font-bold text-emerald-700">
                      ✓ En stock
                    </span>
                  )}
                </div>

                <p className="mt-2 font-mono text-[11px] font-semibold text-[#0a2a9c]">
                  {item.categoryLabel}
                </p>

                <h3 className="mt-1 text-lg font-black leading-snug tracking-[-0.03em] text-[#100d0c]">
                  <Link href={`/${item.reviewSlug}/`} className="hover:text-[#c8101a]">
                    {item.name}
                  </Link>
                </h3>

                <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#100d0c]/70">
                  {item.specs}
                </p>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#100d0c]/80">
                  {item.bestFor}
                </p>

                {/* Live ES Price Block (Strict Hybrid Mode) */}
                {hasLivePrice && live && (
                  <div className="mt-4 flex flex-wrap items-baseline gap-2 rounded-2xl bg-[#faf6f3] px-3.5 py-2">
                    <span className="text-xl font-black text-[#100d0c]">
                      {live.price_display}
                    </span>
                    {live.list_price_display &&
                      live.list_price_display !== live.price_display && (
                        <span className="text-xs text-[#100d0c]/50 line-through">
                          {live.list_price_display}
                        </span>
                      )}
                    {live.savings_percentage && live.savings_percentage > 0 && (
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                        -{live.savings_percentage}%
                      </span>
                    )}
                  </div>
                )}

                {isOutOfStock && (
                  <div className="mt-4 rounded-2xl border border-amber-400/70 bg-amber-50 p-3">
                    <p className="font-mono text-[10px] font-black uppercase text-amber-900">
                      ⚠ Temporalmente sin stock
                    </p>
                    {alts[0] && (
                      <a
                        href={
                          alts[0].detail_page_url ||
                          `https://www.amazon.es/dp/${alts[0].asin}?tag=charlielingan-21`
                        }
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="mt-1.5 block text-[11px] font-bold text-[#0a2a9c] underline hover:text-[#c8101a]"
                      >
                        Alternativa en stock: {(alts[0].title || alts[0].asin).slice(0, 42)}…
                        {alts[0].price_display ? ` (${alts[0].price_display})` : ""}
                      </a>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-col gap-2 border-t border-[#100d0c]/10 pt-4">
                  <AmazonButton
                    queryES={item.queryES}
                    queryUS={item.queryUS}
                    asinES={live?.asin}
                    liveUrl={live?.detail_page_url}
                    priceDisplay={null}
                    isLiveES={Boolean(live)}
                    isOutOfStock={isOutOfStock}
                    regionOverride={region}
                    label="Ver en Amazon"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                  />
                  <Link
                    href={`/${item.reviewSlug}/`}
                    className="text-center font-mono text-[11px] font-bold text-[#100d0c]/75 transition-colors hover:text-[#c8101a]"
                  >
                    Leer análisis técnico →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {region === "ES" && latestFetchedAt && (
          <p className="mt-6 text-[11px] leading-relaxed text-[#100d0c]/60">
            Precios y disponibilidad mostrados procedentes de Amazon España comprobados el{" "}
            <strong>{latestFetchedAt}</strong> (hora peninsular). Sujetos a cambios; el precio
            vigente en Amazon.es en el momento de la compra es el aplicable.
          </p>
        )}
      </div>
    </section>
  );
}
