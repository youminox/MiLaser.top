import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial`,
  description: `Cómo investigamos, comparamos y verificamos medidores láser, niveles autonivelantes 360° y telémetros en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <article className="bg-[#ece0d8] pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
            Metodología Editorial E-E-A-T
          </span>
          <h1 className="mt-4 font-black tracking-[-0.05em] text-white" style={{ fontSize: "clamp(34px, 5vw, 60px)", lineHeight: 0.94 }}>
            Cómo investigamos y evaluamos cada herramienta láser.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/80">
            {SITE_DOMAIN} es una publicación independiente propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black text-white underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}) dedicada en exclusiva a la medición y nivelación láser en
            español.
          </p>
        </header>

        <section className="space-y-4 rounded-3xl border border-[#100d0c]/15 bg-white p-8">
          <h2 className="ravel-h text-3xl">1. Verificación contra normativa ISO y fichas oficiales.</h2>
          <p className="text-[17px] leading-relaxed text-[#100d0c]/90">
            No copiamos promesas publicitarias. Contrastamos cada distanciómetro y nivel láser con
            la documentación técnica del fabricante (Bosch Professional, Leica Geosystems, DeWalt,
            Makita, Huepar, Stabila, Topcon y Nikon), revisando certificación{" "}
            <strong>ISO 16333-1</strong>, clase de seguridad <strong>IEC 60825-1</strong>,
            tolerancia en milímetros por metro y grado real de protección IP54/IP65/IP67.
          </p>
        </section>

        <section className="space-y-4 rounded-3xl border border-[#100d0c]/15 bg-white p-8">
          <h2 className="ravel-h text-3xl">2. Criterios prácticos de obra y bricolaje.</h2>
          <ul className="space-y-2.5 text-[16px] text-[#100d0c]/88">
            <li>• <strong>Alcance efectivo real:</strong> distinguimos entre radio y diámetro, interiores oscuros frente a luz diurna y alcance con receptor de modo pulso.</li>
            <li>• <strong>Visibilidad del diodo:</strong> comparamos haces verdes de 515 nm frente a rojos de 635 nm y cámaras Pointfinder para exteriores.</li>
            <li>• <strong>Autonomía y plataforma de energía:</strong> evaluamos el coste real de baterías Li-Ion USB-C, plataformas 12V/18V XR/CXT y pilas alcalinas.</li>
            <li>• <strong>Servicio posventa y calibración:</strong> priorizamos marcas con repuestos, calibración estable y miles de valoraciones verificadas en Amazon España y USA/Latam.</li>
          </ul>
        </section>

        <section className="space-y-4 rounded-3xl border border-[#100d0c]/15 bg-white p-8">
          <h2 className="ravel-h text-3xl">3. Independencia editorial y contacto.</h2>
          <p className="text-[17px] leading-relaxed text-[#100d0c]/90">
            Financiamos la plataforma mediante el Programa de Afiliados de Amazon y Google AdSense.
            Si detectas un cambio de versión en algún modelo o quieres proponernos una comparativa,
            escríbenos a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
