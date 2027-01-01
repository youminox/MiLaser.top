import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelLaserScrollFilm from "@/components/home/RavelLaserScrollFilm";
import RavelLaserShowcaseSection from "@/components/home/RavelLaserShowcaseSection";
import LaserInteractiveComparator from "@/components/LaserInteractiveComparator";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Guía de Medición Láser, Niveles Autonivelantes y Comparador`,
  description:
    "Guía especializada en español sobre herramientas de medición láser para arquitectos, ingenieros, constructores y bricolaje. Comparador interactivo de distancia, precisión, autonomía y presupuesto con Bosch, DeWalt, Leica, Makita y Huepar.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Medidores Láser, Niveles 360° y Comparador Interactivo`,
    description:
      "Compara distancia de medición, precisión ±1,5 mm, autonomía y haz verde/rojo en más de 30 modelos reales de Bosch, Leica, DeWalt, Makita y Huepar en Amazon.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Qué diferencia real existe entre un nivel láser verde y un nivel láser rojo?",
    a: "El ojo humano es aproximadamente cuatro veces más sensible a la longitud de onda verde (515–532 nm) que a la roja (635–650 nm). En estancias soleadas y reformas diurnas el haz verde se distingue mucho mejor a 15–30 metros, aunque consume más batería que un diodo rojo equivalente.",
  },
  {
    q: "¿Qué medidor láser elegir para trabajar en exteriores bajo sol directo?",
    a: "A plena luz del sol ningún punto láser rojo o verde resulta fácil de ver más allá de 15–20 metros. Para fachadas, tejados o naves abiertas conviene elegir un distanciómetro con cámara digital integrada (Pointfinder) como Leica DISTO X4, Leica DISTO D5 o Bosch Professional GLM 150-27 C.",
  },
  {
    q: "¿Cuándo merece la pena un nivel láser 4D de 16 líneas frente a un 3D de 12 líneas?",
    a: "Los niveles 3D (3×360°) cubren el 90% de trabajos de pladur, falsos techos, muebles y tabiquería. Un 4D (como Huepar S04CG) añade una cuarta torreta horizontal inferior a pocos milímetros del suelo, pensada específicamente para alicatadores, soladores y comprobación de planitud en pavimentos.",
  },
  {
    q: "¿Cómo puedo comprobar en obra si mi nivel láser sigue calibrado tras un golpe?",
    a: "Realiza la prueba de rotación a 180° entre dos paredes separadas al menos 5 metros: marca el haz horizontal, gira el instrumento 180° sin variar la altura del trípode y comprueba si la desviación supera la tolerancia oficial (generalmente ±0,2 a ±0,3 mm por metro).",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Laser Film (700svh) + Fixed Optical Rail */}
      <RavelLaserScrollFilm />

      {/* 2. Ravel-Style 2-Row Showcase + Self-Drawing Continuous Crimson Laser Beam Thread */}
      <RavelLaserShowcaseSection />

      {/* 3. Interactive Laser Measurement Comparator */}
      <LaserInteractiveComparator publishedSlugs={publishedSlugs} />

      {/* 3.5 Live Amazon Creators API ES Flagship Showcase (Strict Hybrid Mode) */}
      <AmazonHomeShowcase />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Modelos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales pilares de nuestra guía: rankings por categoría y
                  pruebas técnicas de Bosch GLM 50-27 CG, Leica DISTO D2 y X4, Bosch GLL 3-80 CG,
                  Huepar B03CG/S04CG, DeWalt DCE089D1G, rotativos GRL 400 H y Nikon Forestry Pro II.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Explorar todas las guías →
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
                >
                  <div className="overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : "Comparativa"}
                      </span>
                      <span className="font-mono text-[11px] text-[#100d0c]/55">
                        {item.readTime}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-black leading-snug tracking-[-0.03em] text-[#100d0c] transition-colors group-hover:text-[#c8101a]">
                      {item.title}
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#100d0c]/75 line-clamp-3">
                      {item.metaDescription}
                    </p>
                    <span className="mt-4 inline-flex items-center text-xs font-black text-[#c8101a]">
                      Ver análisis y tabla →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 8 Thematic Clusters / Hubs */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24">
        <div className="wrap">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              8 Silos Especializados
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Explora por categoría láser.
            </h2>
            <p className="mt-4 text-base text-[#100d0c]/80">
              Desde distanciómetros Bluetooth de bolsillo hasta niveles rotativos de 800 metros,
              puntales telescópicos suelo-techo y detectores de modo pulso para exteriores.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/categoria/${c.id}/`}
                data-reveal=""
                className="group flex flex-col rounded-3xl border border-[#100d0c]/12 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl" aria-hidden="true">
                    {c.icon}
                  </span>
                  <span className="rounded-full bg-[#ece0d8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#100d0c]">
                    {countByCluster.get(c.id) || 0} guías
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-black tracking-[-0.03em] text-[#100d0c] group-hover:text-[#c8101a]">
                  {c.shortName}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#100d0c]/75">
                  {c.description}
                </p>
                <span className="mt-4 font-mono text-xs font-bold text-[#0a2a9c] group-hover:text-[#c8101a]">
                  Entrar a la categoría →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Featured Informational Technical Guides */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#7a4a00] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Guías Prácticas de Obra y Cálculos
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Medición, nivelación y cálculo.
                </h2>
                <p className="mt-4 text-base text-[#100d0c]/80">
                  Tutoriales técnicos sin relleno sobre cálculo de m² y materiales, Pitágoras,
                  replanteo de cota de 1 metro, pladur, alicatado y pruebas de calibración 180°.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver archivo completo →
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col rounded-3xl border border-[#100d0c]/15 bg-white/90 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0a2a9c] hover:shadow-lg"
                >
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0a2a9c]">
                    Guía Técnica · {info.readTime}
                  </span>
                  <h3 className="mt-3 text-lg font-black leading-snug tracking-[-0.03em] text-[#100d0c] group-hover:text-[#c8101a]">
                    {info.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#100d0c]/75 line-clamp-3">
                    {info.metaDescription}
                  </p>
                  <span className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#c8101a]">
                    Leer guía paso a paso →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. E-E-A-T Editorial Methodology & Home FAQs */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f6eee9] py-16 sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] lg:col-span-5 sm:p-10">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Metodología E-E-A-T
            </span>
            <h2 className="mt-4 font-black tracking-[-0.05em] text-white" style={{ fontSize: "clamp(30px, 3.6vw, 48px)", lineHeight: 0.94 }}>
              Cómo evaluamos cada láser.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#ece0d8]/80">
              En {SITE_DOMAIN} rechazamos fichas copiadas y cifras de alcance infladas. Contrastamos
              certificaciones <strong>ISO 16333-1</strong>, desviación real a 10 y 30 metros,
              visibilidad de diodos verdes y rojos bajo luz natural, grados de estanqueidad IP y
              coste de plataformas de baterías para España y Latinoamérica.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/sobre-nosotros/"
                className="rounded-full bg-[#c8101a] px-5 py-2.5 text-sm font-black text-white hover:bg-[#a90c15]"
              >
                Ver metodología completa
              </Link>
              <Link
                href="/carlos-eden-lingan-borja/"
                className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-black text-white hover:bg-white/10"
              >
                Sobre el propietario
              </Link>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="ravel-h text-3xl sm:text-5xl">Dudas frecuentes en medición láser.</h2>
            <div className="mt-5 space-y-3">
              {HOME_FAQS.map((f) => (
                <details
                  key={f.q}
                  className="group rounded-2xl border border-[#100d0c]/15 bg-white p-5 open:border-[#c8101a]/50"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-black text-[#100d0c]">
                    <span>{f.q}</span>
                    <span className="text-[#c8101a] transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/85">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
