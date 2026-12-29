import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Política de Privacidad`,
  description: `Política de privacidad, tratamiento de datos, cookies y publicidad de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <article className="bg-[#ece0d8] pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="rounded-3xl border border-[#100d0c]/15 bg-white p-8 sm:p-12">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Protección de Datos
          </span>
          <h1 className="ravel-h mt-3 text-4xl sm:text-5xl">Política de Privacidad.</h1>
          <div className="mt-6 space-y-5 text-[16px] leading-relaxed text-[#100d0c]/90">
            <p>
              El responsable del tratamiento de los datos recabados a través de{" "}
              <strong>{SITE_DOMAIN}</strong> es{" "}
              <Link href="/carlos-eden-lingan-borja/" className="font-black underline">
                {LEGAL_OWNER.name}
              </Link>
              , domiciliado en {LEGAL_OWNER.address}, con correo electrónico de contacto{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
                {LEGAL_OWNER.email}
              </a>
              .
            </p>
            <h2 className="text-2xl font-black text-[#100d0c]">1. Datos que recopilamos</h2>
            <p>
              La navegación por {SITE_DOMAIN} no requiere registro ni entrega de datos personales.
              Únicamente almacenamos: (a) tu preferencia local de tienda Amazon España o USA/Latam
              en <code>localStorage</code>; (b) consultas enviadas voluntariamente a través del
              asistente de chat online; y (c) métricas anónimas de clics en enlaces de productos y
              rendimiento técnico para mejorar nuestras guías.
            </p>
            <h2 className="text-2xl font-black text-[#100d0c]">2. Google AdSense y Cookies de Terceros</h2>
            <p>
              Este sitio utiliza Google AdSense para mostrar anuncios relevantes. Terceros, incluido
              Google, utilizan cookies para mostrar anuncios basados en visitas anteriores del
              usuario a este u otros sitios web. Puedes gestionar o inhabilitar la publicidad
              personalizada desde la configuración de anuncios de Google.
            </p>
            <h2 className="text-2xl font-black text-[#100d0c]">3. Enlaces de Afiliados de Amazon</h2>
            <p>
              Al hacer clic en un enlace hacia <code>amazon.es</code> o <code>amazon.com</code>,
              abandonas {SITE_DOMAIN} y pasas a regirte por la política de privacidad y cookies de
              Amazon.
            </p>
            <h2 className="text-2xl font-black text-[#100d0c]">4. Derechos del usuario</h2>
            <p>
              Puedes solicitar acceso, rectificación o eliminación de cualquier consulta enviada al
              chat escribiendo en cualquier momento a{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
                {LEGAL_OWNER.email}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
