import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Términos y Condiciones de Uso`,
  description: `Condiciones generales de acceso y uso del portal técnico ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosCondicionesPage() {
  return (
    <article className="bg-[#ece0d8] pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="rounded-3xl border border-[#100d0c]/15 bg-white p-8 sm:p-12">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Condiciones de Uso
          </span>
          <h1 className="ravel-h mt-3 text-4xl sm:text-5xl">Términos y Condiciones.</h1>
          <div className="mt-6 space-y-5 text-[16px] leading-relaxed text-[#100d0c]/90">
            <p>
              El acceso y navegación en <strong>{SITE_DOMAIN}</strong> —web propiedad de{" "}
              <Link href="/carlos-eden-lingan-borja/" className="font-black underline">
                {LEGAL_OWNER.name}
              </Link>
              , domiciliado en {LEGAL_OWNER.address} ({LEGAL_OWNER.email})— implica la aceptación
              de los presentes Términos y Condiciones.
            </p>
            <h2 className="text-2xl font-black text-[#100d0c]">1. Finalidad informativa y seguridad en obra</h2>
            <p>
              Todas las guías, cálculos de materiales, pruebas de calibración y comparativas
              publicadas en {SITE_DOMAIN} tienen finalidad informativa y orientativa. En proyectos
              estructurales, levantamientos topográficos oficiales o seguridad láser IEC 60825-1, el
              usuario debe seguir siempre los manuales del fabricante y la normativa profesional
              vigente en su país.
            </p>
            <h2 className="text-2xl font-black text-[#100d0c]">2. Propiedad intelectual</h2>
            <p>
              Los textos, estructura, comparador interactivo, código y fotografías generadas
              originales de {SITE_DOMAIN} son propiedad de {LEGAL_OWNER.name}. Las marcas
              comerciales mencionadas (Bosch, Leica, DeWalt, Makita, Huepar, Mileseey, Cigman,
              Stabila, Nikon, Topcon, Amazon) pertenecen exclusivamente a sus respectivos titulares.
            </p>
            <h2 className="text-2xl font-black text-[#100d0c]">3. Compras en plataformas externas</h2>
            <p>
              {SITE_DOMAIN} no vende herramientas directamente ni procesa pagos. Toda compra se
              realiza en las tiendas oficiales de Amazon, sujetas a sus condiciones de envío,
              garantía y devolución.
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
