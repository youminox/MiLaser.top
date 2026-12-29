import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto`,
  description: `Datos identificativos legales del titular de ${SITE_DOMAIN}: ${LEGAL_OWNER.name}, domicilio en ${LEGAL_OWNER.address} y correo oficial.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <article className="bg-[#ece0d8] pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="rounded-3xl border border-[#100d0c]/15 bg-white p-8 sm:p-12">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
            Información Identificativa
          </span>
          <h1 className="ravel-h mt-3 text-4xl sm:text-5xl">Aviso Legal y Contacto.</h1>
          <div className="mt-6 space-y-5 text-[16px] leading-relaxed text-[#100d0c]/90">
            <ul className="space-y-2 rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-6">
              <li>
                <strong>Sitio web:</strong> {SITE_DOMAIN} ({SITE_URL})
              </li>
              <li>
                <strong>Propietario y Titular Legal:</strong>{" "}
                <Link href="/carlos-eden-lingan-borja/" className="font-black underline">
                  {LEGAL_OWNER.name}
                </Link>
              </li>
              <li>
                <strong>Domicilio:</strong> {LEGAL_OWNER.address}
              </li>
              <li>
                <strong>Correo electrónico oficial:</strong>{" "}
                <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
                  {LEGAL_OWNER.email}
                </a>
              </li>
            </ul>
            <p>
              Para notificaciones legales, derechos de autor, consultas editoriales, correcciones
              técnicas o colaboración comercial, escribe directamente a{" "}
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
