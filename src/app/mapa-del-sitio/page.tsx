import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio HTML`,
  description: `Índice completo de páginas activas, categorías especializadas, comparador láser y artículos publicados en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
  robots: { index: true, follow: true },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap space-y-12">
        <div className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Índice HTML Completo
          </span>
          <h1
            className="mt-4 font-black tracking-[-0.05em] text-white"
            style={{ fontSize: "clamp(34px, 5vw, 64px)", lineHeight: 0.94 }}
          >
            Mapa del sitio de {SITE_DOMAIN}.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#ece0d8]/80">
            Acceso directo a todas las secciones principales, los 8 hubs temáticos y los{" "}
            <strong>{published.length} artículos activos</strong> publicados actualmente.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#100d0c]/15 bg-white p-6">
            <h2 className="text-2xl font-black text-[#100d0c]">Secciones Principales</h2>
            <ul className="mt-4 space-y-2 text-sm font-semibold">
              <li>
                <Link href="/" className="hover:text-[#c8101a]">
                  Portada · {SITE_DOMAIN}
                </Link>
              </li>
              <li>
                <Link href="/comparador-laser/" className="hover:text-[#c8101a]">
                  Comparador Interactivo de Medición Láser
                </Link>
              </li>
              <li>
                <Link href="/guias/" className="hover:text-[#c8101a]">
                  Archivo de Guías y Comparativas
                </Link>
              </li>
              <li>
                <Link href="/sobre-nosotros/" className="hover:text-[#c8101a]">
                  Sobre Nosotros y Metodología Editorial
                </Link>
              </li>
              <li>
                <Link href="/carlos-eden-lingan-borja/" className="hover:text-[#c8101a]">
                  Propietario Editorial: CARLOS EDEN LINGAN BORJA
                </Link>
              </li>
              <li>
                <Link href="/aviso-afiliados-amazon/" className="hover:text-[#c8101a]">
                  Aviso de Afiliados de Amazon
                </Link>
              </li>
              <li>
                <Link href="/politica-de-privacidad/" className="hover:text-[#c8101a]">
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link href="/terminos-y-condiciones/" className="hover:text-[#c8101a]">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/aviso-legal/" className="hover:text-[#c8101a]">
                  Aviso Legal y Contacto
                </Link>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-[#100d0c]/15 bg-white p-6">
            <h2 className="text-2xl font-black text-[#100d0c]">Categorías y Hubs</h2>
            <ul className="mt-4 space-y-2 text-sm font-semibold">
              {CLUSTERS.map((c) => (
                <li key={c.id}>
                  <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                    {c.icon} {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-8">
          {CLUSTERS.map((c) => {
            const items = published.filter((a) => a.cluster === c.id);
            if (items.length === 0) return null;
            return (
              <div key={c.id} className="rounded-3xl border border-[#100d0c]/15 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#100d0c]/10 pb-3">
                  <h2 className="text-xl font-black text-[#100d0c]">
                    <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                      {c.name}
                    </Link>
                  </h2>
                  <span className="font-mono text-xs text-[#100d0c]/60">
                    {items.length} publicados
                  </span>
                </div>
                <ul className="mt-4 grid gap-2.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/${item.slug}/`}
                        className="font-semibold text-[#100d0c]/85 hover:text-[#c8101a]"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
