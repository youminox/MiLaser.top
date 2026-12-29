import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon`,
  description: `Información oficial sobre la participación de ${SITE_DOMAIN} en el Programa de Afiliados de Amazon España y Amazon Estados Unidos.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <article className="bg-[#ece0d8] pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-6">
        <div className="rounded-3xl border border-[#100d0c]/15 bg-white p-8 sm:p-12">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Transparencia Comercial
          </span>
          <h1 className="ravel-h mt-3 text-4xl sm:text-5xl">Aviso de Afiliados de Amazon.</h1>
          <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-[#100d0c]/90">
            <p>
              <strong>En calidad de Afiliado de Amazon, {SITE_DOMAIN} obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables.</strong>
            </p>
            <p>
              {SITE_DOMAIN}, sitio web propiedad de{" "}
              <Link href="/carlos-eden-lingan-borja/" className="font-black underline">
                {LEGAL_OWNER.name}
              </Link>{" "}
              (domiciliado en {LEGAL_OWNER.address}, correo{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
                {LEGAL_OWNER.email}
              </a>
              ), participa en el Programa de Afiliados de Amazon EU (`amazon.es`) y Amazon Services
              LLC Associates Program (`amazon.com`), diseñados para ofrecer a sitios web especializados
              un medio de obtener comisiones mediante enlaces directos hacia productos verificados.
            </p>
            <p>
              El precio que pagas en Amazon es exactamente el mismo que si accedieras directamente
              sin utilizar nuestros enlaces. Todos los enlaces salientes hacia Amazon incluyen
              explícitamente el atributo técnico <code>rel=&quot;nofollow sponsored&quot;</code> y no
              condicionan nuestras valoraciones técnicas ni la posición de ningún producto en los
              rankings.
            </p>
            <p>
              Los precios y la disponibilidad mostrados en nuestras tablas y comparador tienen
              carácter orientativo; la información final vinculante es siempre la publicada por
              Amazon en el momento de la compra.
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
