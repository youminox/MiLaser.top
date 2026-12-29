import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";
import LaserInteractiveComparator from "@/components/LaserInteractiveComparator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Comparador Interactivo de Medidores y Niveles Láser`,
  description:
    "Filtra más de 30 medidores láser de distancia, niveles autonivelantes 360°, rotativos y telémetros ópticos de Bosch, Leica, DeWalt, Makita y Huepar por alcance, precisión, autonomía y presupuesto.",
  alternates: { canonical: `${SITE_URL}/comparador-laser/` },
  openGraph: {
    title: `Comparador Interactivo Láser | ${SITE_DOMAIN}`,
    description:
      "Compara cara a cara hasta 3 equipos de medición láser reales disponibles en Amazon España y USA/Latam.",
    url: `${SITE_URL}/comparador-laser/`,
  },
};

export default function ComparadorLaserPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);

  return (
    <div className="bg-[#100d0c] pt-16">
      <LaserInteractiveComparator publishedSlugs={publishedSlugs} compactTitle />
    </div>
  );
}
