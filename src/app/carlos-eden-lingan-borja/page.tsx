import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${LEGAL_OWNER.name} (Charlie Lingan) — Propietario y Fundador de ${SITE_DOMAIN}`,
  description: `Página oficial del propietario legal, fundador y responsable editorial de ${SITE_DOMAIN}: ${LEGAL_OWNER.name} (Charlie Lingan), domiciliado en Lima, Peru.`,
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    title: `${LEGAL_OWNER.name} — Propietario de ${SITE_DOMAIN}`,
    description: `Transparencia editorial, trayectoria empresarial y contacto directo con ${LEGAL_OWNER.name} (Charlie Lingan).`,
  },
};

export default function OwnerProfilePage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    inLanguage: "es",
    mainEntity: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: LEGAL_OWNER.shortName,
      jobTitle: "Fundador y Responsable Editorial",
      email: `mailto:${LEGAL_OWNER.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lima",
        addressCountry: "PE",
      },
      sameAs: ["https://charlielingan.com"],
      worksFor: {
        "@type": "Organization",
        name: SITE_DOMAIN,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <article className="bg-[#ece0d8] pb-24 pt-28 sm:pt-32">
        <div className="wrap max-w-5xl space-y-10">
          {/* Hero Editorial Header */}
          <header className="rounded-[2.25rem] bg-[#100d0c] p-8 text-[#ece0d8] shadow-xl sm:p-14">
            <span className="inline-flex rounded-full bg-[#c8101a] px-4 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
              Propietario Legal y Responsable Editorial
            </span>
            <h1
              className="mt-5 font-black tracking-[-0.05em] text-white"
              style={{ fontSize: "clamp(36px, 5.4vw, 68px)", lineHeight: 0.94 }}
            >
              {LEGAL_OWNER.name}.
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[#ece0d8]/85">
              Titular legal, fundador y director editorial de <strong>{SITE_DOMAIN}</strong>,
              domiciliado en {LEGAL_OWNER.address}. Esta página certifica con transparencia la
              autoría, propiedad y criterios técnicos que rigen nuestras guías de medición láser.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={`mailto:${LEGAL_OWNER.email}`}
                className="inline-flex min-h-[48px] items-center rounded-full bg-[#c8101a] px-6 text-sm font-black text-white transition hover:bg-[#a90c15]"
              >
                Escribir a {LEGAL_OWNER.email}
              </a>
              <Link
                href="/sobre-nosotros/"
                className="inline-flex min-h-[48px] items-center rounded-full border border-white/25 px-6 text-sm font-black text-white transition hover:bg-white/10"
              >
                Ver metodología editorial
              </Link>
            </div>
          </header>

          {/* Purpose & Editorial Story */}
          <section
            data-reveal=""
            className="rounded-3xl border border-[#100d0c]/15 bg-white p-8 shadow-sm sm:p-10"
          >
            <h2 className="ravel-h text-3xl sm:text-4xl">
              Por qué creamos {SITE_DOMAIN} para arquitectos, constructores y bricolaje.
            </h2>
            <div className="mt-5 space-y-4 text-[17px] leading-[1.7] text-[#100d0c]/90">
              <p>
                Elegir un medidor láser de distancias, un nivel autonivelante 360° o un telémetro
                exterior suele convertirse en una compra frustrante: fichas técnicas con alcances
                inflados bajo condiciones de laboratorio, confusión entre radio y diámetro,
                diferencias mal explicadas entre diodos verdes y rojos, y dudas reales sobre
                compatibilidad de baterías o receptores.
              </p>
              <p>
                Creamos <strong>{SITE_DOMAIN}</strong> con el propósito honesto de ayudar a
                arquitectos, ingenieros, jefes de obra, instaladores de pladur, alicatadores y
                aficionados exigentes a resolver sus dudas técnicas paso a paso —desde calcular
                metros cuadrados y pendientes hasta verificar la calibración tras un golpe— y
                tomar decisiones de compra informadas mediante comparativas claras y nuestro{" "}
                <Link href="/comparador-laser/" className="font-black text-[#c8101a] underline">
                  Comparador Interactivo de Medición Láser
                </Link>
                .
              </p>
            </div>
          </section>

          {/* Charlie Lingan H2 + Professional Ventures (No external links to the 3 ventures; ONLY 1 external dofollow link to https://charlielingan.com) */}
          <section
            data-reveal=""
            className="rounded-3xl border border-[#100d0c]/15 bg-white p-8 shadow-sm sm:p-10"
          >
            <h2 className="ravel-h text-3xl sm:text-4xl">
              Trayectoria de Charlie Lingan y respaldo empresarial.
            </h2>
            <div className="mt-5 space-y-4 text-[17px] leading-[1.7] text-[#100d0c]/90">
              <p>
                Además de liderar medios digitales especializados en tecnología, precisión y
                herramientas de compra inteligente, mi recorrido como emprendedor y director de
                proyectos incluye iniciativas empresariales como <strong>You Minox</strong>,{" "}
                <strong>Venzzio</strong> y <strong>Proflimsa</strong>, que avalan nuestra cultura
                de rigor operativo, claridad comercial y atención directa al cliente.
              </p>
              <p>
                Puedes conocer más sobre mi trabajo, publicaciones y proyectos digitales en mi web
                oficial{" "}
                <a
                  href="https://charlielingan.com"
                  className="font-black text-[#0a2a9c] underline decoration-2 underline-offset-4 hover:text-[#c8101a]"
                >
                  Charlie Lingan (charlielingan.com)
                </a>
                .
              </p>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Referencia Empresarial
                </p>
                <p className="mt-1 text-xl font-black text-[#100d0c]">You Minox</p>
                <p className="mt-1 text-sm text-[#100d0c]/75">
                  Comercio electrónico especializado, operación logística y experiencia de cliente.
                </p>
              </div>
              <div className="rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                  Referencia Empresarial
                </p>
                <p className="mt-1 text-xl font-black text-[#100d0c]">Venzzio</p>
                <p className="mt-1 text-sm text-[#100d0c]/75">
                  Desarrollo de marca, estrategia de producto y posicionamiento digital.
                </p>
              </div>
              <div className="rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-5">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7a4a00]">
                  Referencia Empresarial
                </p>
                <p className="mt-1 text-xl font-black text-[#100d0c]">Proflimsa</p>
                <p className="mt-1 text-sm text-[#100d0c]/75">
                  Gestión operativa orientada a calidad, control técnico y cumplimiento profesional.
                </p>
              </div>
            </div>
          </section>

          {/* Direct Contact & Compliance Card */}
          <section
            data-reveal=""
            className="grid gap-6 rounded-3xl border border-[#100d0c]/15 bg-[#100d0c] p-8 text-[#ece0d8] sm:grid-cols-2 sm:p-10"
          >
            <div>
              <h2 className="text-2xl font-black text-white">Contacto directo con el propietario</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#ece0d8]/80">
                Si tienes alguna duda sobre un medidor láser, una corrección técnica sobre alguna
                tabla de especificaciones o consultas legales/comerciales sobre {SITE_DOMAIN},
                puedes escribirme directamente a mi correo personal:
              </p>
              <p className="mt-4">
                <a
                  href={`mailto:${LEGAL_OWNER.email}`}
                  className="font-mono text-base font-bold text-[#ff878e] underline hover:text-white"
                >
                  {LEGAL_OWNER.email}
                </a>
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-5 text-sm">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff878e]">
                Cumplimiento AdSense y Amazon Afiliados
              </p>
              <ul className="mt-3 space-y-2 text-[#ece0d8]/85">
                <li>• Titular legal: {LEGAL_OWNER.name}</li>
                <li>• Domicilio: {LEGAL_OWNER.address}</li>
                <li>• Financiación transparente mediante Google AdSense y Amazon Afiliados</li>
                <li>• Independencia editorial: ningún fabricante paga por aparecer en rankings</li>
              </ul>
            </div>
          </section>
        </div>
      </article>
    </>
  );
}
