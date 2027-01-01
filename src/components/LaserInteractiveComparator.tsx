"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LASER_COMPARATOR_MODELS,
  type BudgetBandKey,
  type LaserBeamKey,
  type LaserCategoryKey,
  type LaserPowerKey,
} from "@/lib/laser-comparator-data";
import { COMPARATOR_PRESET_EVENT } from "@/lib/chat-constants";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonCreatorsBundle,
  pickBestSearchMatch,
  type AmazonLiveProduct,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

const TIER_LABELS: Record<BudgetBandKey, string> = {
  "under-60": "Gama Entrada",
  "60-150": "Gama Media",
  "150-350": "Gama Avanzada",
  "over-350": "Gama Pro",
};

interface LaserInteractiveComparatorProps {
  publishedSlugs?: string[];
  compactTitle?: boolean;
}

export default function LaserInteractiveComparator({
  publishedSlugs = [],
  compactTitle = false,
}: LaserInteractiveComparatorProps) {
  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  const [categoryFilter, setCategoryFilter] = useState<"all" | LaserCategoryKey>("all");
  const [beamFilter, setBeamFilter] = useState<"all" | LaserBeamKey>("all");
  const [powerFilter, setPowerFilter] = useState<"all" | LaserPowerKey>("all");
  const [budgetFilter, setBudgetFilter] = useState<"all" | BudgetBandKey>("all");
  const [minRange, setMinRange] = useState<number>(0);
  const [precisionOnlyHigh, setPrecisionOnlyHigh] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "bosch-glm-50-27-cg",
    "leica-disto-d2",
    "huepar-b03cg",
  ]);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [comparedLiveMap, setComparedLiveMap] = useState<
    Record<string, AmazonLiveProduct | null>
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

  useEffect(() => {
    const onPreset = (e: Event) => {
      const detail = (e as CustomEvent<{
        categoryFilter?: string;
        beamFilter?: string;
        budgetFilter?: string;
        laserId?: string;
      }>).detail;
      if (!detail) return;
      if (detail.categoryFilter) {
        setCategoryFilter(detail.categoryFilter as "all" | LaserCategoryKey);
      }
      if (detail.beamFilter) {
        setBeamFilter(detail.beamFilter as "all" | LaserBeamKey);
      }
      if (detail.budgetFilter) {
        setBudgetFilter(detail.budgetFilter as "all" | BudgetBandKey);
      }
      if (detail.laserId) {
        setSelectedIds((prev) =>
          prev.includes(detail.laserId!) ? prev : [detail.laserId!, ...prev].slice(0, 3)
        );
      }
    };
    window.addEventListener(COMPARATOR_PRESET_EVENT, onPreset);
    return () => window.removeEventListener(COMPARATOR_PRESET_EVENT, onPreset);
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LASER_COMPARATOR_MODELS.filter((m) => {
      if (categoryFilter !== "all" && m.category !== categoryFilter) return false;
      if (beamFilter !== "all" && m.beamType !== beamFilter) return false;
      if (powerFilter !== "all" && m.powerType !== powerFilter) return false;
      if (budgetFilter !== "all" && m.budgetBand !== budgetFilter) return false;
      if (minRange > 0 && m.rangeMeters < minRange) return false;
      if (precisionOnlyHigh && m.precisionScore > 1) return false;
      if (
        q &&
        !`${m.name} ${m.brand} ${m.categoryLabel} ${m.bestFor} ${m.beamLabel}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, beamFilter, powerFilter, budgetFilter, minRange, precisionOnlyHigh, searchQuery]);

  const comparedModels = useMemo(
    () => LASER_COMPARATOR_MODELS.filter((m) => selectedIds.includes(m.id)),
    [selectedIds]
  );

  useEffect(() => {
    if (region !== "ES" || comparedModels.length === 0) {
      setComparedLiveMap({});
      return;
    }
    let cancelled = false;
    fetchAmazonCreatorsBundle({
      searchQueries: comparedModels.map((m) => m.queryES),
      region: "ES",
    }).then((bundle) => {
      if (cancelled) return;
      const next: Record<string, AmazonLiveProduct | null> = {};
      for (const m of comparedModels) {
        next[m.id] = pickBestSearchMatch(bundle.searches[m.queryES]);
      }
      setComparedLiveMap(next);
    });
    return () => {
      cancelled = true;
    };
  }, [region, comparedModels]);

  function toggleCompare(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  function resetFilters() {
    setCategoryFilter("all");
    setBeamFilter("all");
    setPowerFilter("all");
    setBudgetFilter("all");
    setMinRange(0);
    setPrecisionOnlyHigh(false);
    setSearchQuery("");
  }

  return (
    <section
      id="comparador"
      className="relative z-10 scroll-mt-24 bg-[#100d0c] py-16 text-[#ece0d8] sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Herramienta Interactiva · +30 Modelos Reales Amazon
            </span>
            {compactTitle ? (
              <h1 className="mt-4 font-black tracking-[-0.05em] text-white" style={{ fontSize: "clamp(36px, 5.4vw, 72px)", lineHeight: 0.92 }}>
                Comparador Interactivo de Medición Láser.
              </h1>
            ) : (
              <h2 className="mt-4 font-black tracking-[-0.05em] text-white" style={{ fontSize: "clamp(36px, 5.2vw, 68px)", lineHeight: 0.92 }}>
                Comparador interactivo láser.
              </h2>
            )}
            <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/80">
              Filtra medidores de distancia, niveles autonivelantes 360°, rotativos de obra y
              telémetros ópticos de <strong>Bosch, Leica, DeWalt, Makita, Huepar y Mileseey</strong>{" "}
              por alcance real, precisión, autonomía, tipo de haz y presupuesto.
            </p>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="rounded-full border border-white/25 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#ece0d8] transition-colors hover:border-[#c8101a] hover:bg-[#c8101a] hover:text-white"
          >
            Restablecer filtros
          </button>
        </div>

        {/* Interactive Filter Panel */}
        <div className="mt-8 grid gap-4 rounded-3xl border border-white/15 bg-white/[0.06] p-5 sm:grid-cols-2 lg:grid-cols-6 sm:p-6">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#ff878e]">
              Tipo de Equipo
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as "all" | LaserCategoryKey)}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#1a1615] px-3 py-2.5 text-sm font-bold text-white focus:border-[#c8101a] focus:outline-none"
            >
              <option value="all">Todos ({LASER_COMPARATOR_MODELS.length})</option>
              <option value="medidor">Medidor de Distancia</option>
              <option value="exterior-p2p">Exterior con Cámara / P2P</option>
              <option value="nivel-cruz">Nivel Líneas Cruzadas</option>
              <option value="nivel-360">Nivel 360° (3D / 4D)</option>
              <option value="rotativo">Nivel Rotativo Obra</option>
              <option value="telemetro">Telémetro Óptico</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#ff878e]">
              Haz / Óptica
            </label>
            <select
              value={beamFilter}
              onChange={(e) => setBeamFilter(e.target.value as "all" | LaserBeamKey)}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#1a1615] px-3 py-2.5 text-sm font-bold text-white focus:border-[#c8101a] focus:outline-none"
            >
              <option value="all">Cualquier haz</option>
              <option value="verde">Láser Verde (515 nm)</option>
              <option value="rojo">Láser Rojo (635 nm)</option>
              <option value="camara">Cámara Pointfinder Exterior</option>
              <option value="optico">Monocular Óptico 6x</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#ff878e]">
              Alcance Mínimo ({minRange === 0 ? "Todos" : `>= ${minRange} m`})
            </label>
            <select
              value={minRange}
              onChange={(e) => setMinRange(Number(e.target.value))}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#1a1615] px-3 py-2.5 text-sm font-bold text-white focus:border-[#c8101a] focus:outline-none"
            >
              <option value={0}>Cualquier distancia</option>
              <option value={25}>Al menos 25 m</option>
              <option value={50}>Al menos 50 m</option>
              <option value={100}>Al menos 100 m</option>
              <option value={150}>Al menos 150 m</option>
              <option value={400}>Obra / Campo (&gt;= 400 m)</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#ff878e]">
              Autonomía / Energía
            </label>
            <select
              value={powerFilter}
              onChange={(e) => setPowerFilter(e.target.value as "all" | LaserPowerKey)}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#1a1615] px-3 py-2.5 text-sm font-bold text-white focus:border-[#c8101a] focus:outline-none"
            >
              <option value="all">Cualquier alimentación</option>
              <option value="usb-c">Li-Ion USB-C Recargable</option>
              <option value="plataforma-12v-18v">Batería 12V / 18V Obra</option>
              <option value="pilas-aa">Pilas AA / AAA / D / CR2</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#ff878e]">
              Gama / Nivel
            </label>
            <select
              value={budgetFilter}
              onChange={(e) => setBudgetFilter(e.target.value as "all" | BudgetBandKey)}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#1a1615] px-3 py-2.5 text-sm font-bold text-white focus:border-[#c8101a] focus:outline-none"
            >
              <option value="all">Todas las gamas</option>
              <option value="under-60">Gama Entrada / Bricolaje</option>
              <option value="60-150">Gama Media</option>
              <option value="150-350">Gama Avanzada</option>
              <option value="over-350">Gama Profesional</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#ff878e]">
              Buscar Marca / Modelo
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ej. Bosch, Leica, 360..."
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#1a1615] px-3 py-2.5 text-sm font-bold text-white placeholder:text-white/40 focus:border-[#c8101a] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 sm:col-span-2 lg:col-span-6">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#ece0d8]/85">
              <input
                type="checkbox"
                checked={precisionOnlyHigh}
                onChange={(e) => setPrecisionOnlyHigh(e.target.checked)}
                className="h-4 w-4 accent-[#c8101a]"
              />
              Solo precisión profesional máxima (±1,0–1,5 mm o ±0,2–0,3 mm/m)
            </label>
            <span className="font-mono text-xs text-[#ece0d8]/65">
              Mostrando <strong className="text-white">{filtered.length}</strong> de{" "}
              {LASER_COMPARATOR_MODELS.length} modelos · Selecciona hasta 3 para comparar cara a cara
            </span>
          </div>
        </div>

        {/* Side-by-Side Comparison Tray (Up to 3 Models) */}
        {comparedModels.length > 0 && (
          <div className="mt-8 overflow-x-auto rounded-3xl border border-[#c8101a]/50 bg-[#181413] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff878e]">
                Comparativa Cara a Cara ({comparedModels.length}/3 equipos seleccionados)
              </p>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="font-mono text-xs text-[#ece0d8]/65 underline hover:text-white"
              >
                Limpiar selección
              </button>
            </div>
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/15">
                  <th className="py-3 pr-4 font-mono text-xs uppercase text-[#ece0d8]/60">
                    Especificación
                  </th>
                  {comparedModels.map((m) => (
                    <th key={m.id} className="px-4 py-3 font-black text-white">
                      <div className="flex items-center justify-between gap-2">
                        <span>{m.name}</span>
                        <button
                          type="button"
                          onClick={() => toggleCompare(m.id)}
                          className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] hover:bg-[#c8101a]"
                          aria-label={`Quitar ${m.name}`}
                        >
                          ✕
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-[#ece0d8]/85">
                <tr>
                  <td className="py-2.5 pr-4 font-mono text-xs text-[#ece0d8]/60">Categoría</td>
                  {comparedModels.map((m) => (
                    <td key={m.id} className="px-4 py-2.5 font-semibold">
                      {m.categoryLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono text-xs text-[#ece0d8]/60">Alcance Real</td>
                  {comparedModels.map((m) => (
                    <td key={m.id} className="px-4 py-2.5 font-black text-white">
                      {m.rangeLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono text-xs text-[#ece0d8]/60">Precisión</td>
                  {comparedModels.map((m) => (
                    <td key={m.id} className="px-4 py-2.5 font-bold text-[#34e89e]">
                      {m.precisionLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono text-xs text-[#ece0d8]/60">Haz / Óptica</td>
                  {comparedModels.map((m) => (
                    <td key={m.id} className="px-4 py-2.5">
                      {m.beamLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono text-xs text-[#ece0d8]/60">Autonomía / Energía</td>
                  {comparedModels.map((m) => (
                    <td key={m.id} className="px-4 py-2.5">
                      {m.autonomyLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono text-xs text-[#ece0d8]/60">Protección / App</td>
                  {comparedModels.map((m) => (
                    <td key={m.id} className="px-4 py-2.5">
                      {m.ipRating} · {m.bluetooth ? "Bluetooth App" : "Sin Bluetooth"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono text-xs text-[#ece0d8]/60">
                    {region === "ES" ? "Amazon.es" : "Gama"}
                  </td>
                  {comparedModels.map((m) => {
                    const live = region === "ES" ? comparedLiveMap[m.id] : null;
                    const hasLive = Boolean(live && live.price_display && !live.is_out_of_stock);
                    return (
                      <td key={m.id} className="px-4 py-2.5">
                        {hasLive && live ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-black text-white">{live.price_display}</span>
                            {live.savings_percentage && live.savings_percentage > 0 && (
                              <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                                -{live.savings_percentage}%
                              </span>
                            )}
                            <span className="font-mono text-[10px] font-bold text-[#34e89e]">
                              ✓ En stock
                            </span>
                          </div>
                        ) : region === "ES" && live?.is_out_of_stock ? (
                          <span className="font-mono text-xs font-bold text-amber-400">
                            Temporalmente sin stock
                          </span>
                        ) : (
                          <span className="font-mono text-xs text-[#ece0d8]/75">
                            {TIER_LABELS[m.budgetBand]} · Ver en Amazon
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-mono text-xs text-[#ece0d8]/60">Comprar en Amazon</td>
                  {comparedModels.map((m) => {
                    const live = region === "ES" ? comparedLiveMap[m.id] : null;
                    return (
                      <td key={m.id} className="px-4 py-3">
                        <AmazonButton
                          queryES={m.queryES}
                          queryUS={m.queryUS}
                          asinES={live?.asin}
                          liveUrl={live?.detail_page_url}
                          isLiveES={Boolean(live)}
                          isOutOfStock={Boolean(live?.is_out_of_stock)}
                          regionOverride={region}
                          label="Ver oferta"
                        />
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Filtered Results Grid */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m) => {
            const isSelected = selectedIds.includes(m.id);
            const hasLiveReview = publishedSet.has(m.reviewSlug);
            return (
              <article
                key={m.id}
                className={`flex flex-col rounded-3xl border p-5 transition-all duration-300 ${
                  isSelected
                    ? "border-[#c8101a] bg-white/[0.11]"
                    : "border-white/12 bg-white/[0.05] hover:border-white/30"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex rounded-full bg-white/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ff878e]">
                      {m.brand} · {m.categoryLabel}
                    </span>
                    <h3 className="mt-2 text-xl font-black tracking-[-0.03em] text-white">
                      {m.name}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-xl bg-white/12 px-2.5 py-1 font-mono text-[11px] font-bold text-[#ece0d8]">
                    {TIER_LABELS[m.budgetBand]}
                  </span>
                </div>

                <p className="mt-2 text-xs font-semibold text-[#ece0d8]/75">{m.highlight}</p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-black/35 p-2.5">
                    <span className="block font-mono text-[10px] text-[#ece0d8]/55">ALCANCE</span>
                    <strong className="text-white">{m.rangeLabel}</strong>
                  </div>
                  <div className="rounded-xl bg-black/35 p-2.5">
                    <span className="block font-mono text-[10px] text-[#ece0d8]/55">PRECISIÓN</span>
                    <strong className="text-[#34e89e]">{m.precisionLabel}</strong>
                  </div>
                  <div className="rounded-xl bg-black/35 p-2.5">
                    <span className="block font-mono text-[10px] text-[#ece0d8]/55">HAZ / IP</span>
                    <strong className="text-white">
                      {m.beamType === "verde" ? "Verde" : m.beamType === "camara" ? "Cámara" : m.beamType === "optico" ? "Óptico 6x" : "Rojo"} · {m.ipRating}
                    </strong>
                  </div>
                  <div className="rounded-xl bg-black/35 p-2.5">
                    <span className="block font-mono text-[10px] text-[#ece0d8]/55">AUTONOMÍA</span>
                    <strong className="text-white">{m.autonomyHours} h / ref.</strong>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => toggleCompare(m.id)}
                    className={`rounded-full px-3.5 py-2 font-mono text-xs font-bold transition-colors ${
                      isSelected
                        ? "bg-[#34e89e] text-[#100d0c]"
                        : "border border-white/25 text-white hover:border-[#c8101a]"
                    }`}
                  >
                    {isSelected ? "✓ Comparando" : "+ Comparar"}
                  </button>

                  <div className="flex items-center gap-2">
                    {hasLiveReview && (
                      <Link
                        href={`/${m.reviewSlug}/`}
                        className="rounded-full border border-white/20 px-3 py-2 text-xs font-bold text-[#ece0d8] hover:border-white hover:text-white"
                      >
                        Análisis
                      </Link>
                    )}
                    <AmazonButton
                      queryES={m.queryES}
                      queryUS={m.queryUS}
                      label="Amazon"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-1.5 text-xs font-black text-white transition hover:bg-[#a90c15]"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="mt-8 rounded-3xl border border-white/15 bg-white/[0.04] p-10 text-center">
            <p className="text-lg font-black text-white">
              No hay modelos exactos con esa combinación de filtros.
            </p>
            <p className="mt-2 text-sm text-[#ece0d8]/75">
              Prueba a bajar el alcance mínimo o restablecer los filtros para ver todo el catálogo.
            </p>
            <button type="button" onClick={resetFilters} className="btn mt-5">
              Ver todos los equipos láser
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
