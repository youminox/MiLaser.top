import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Medición Láser`,
  description:
    "Archivo completo de comparativas de medidores láser, niveles autonivelantes 360°, rotativos, telémetros, trípodes y guías técnicas de obra en español.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default async function GuiasPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title={`Guías y Comparativas de ${SITE_DOMAIN}`}
      description="Todas las reseñas de modelos reales de Amazon, rankings calidad-precio y manuales prácticos de medición, nivelación y cálculo de superficies activos."
      articles={articles}
      basePath="/guias/"
      currentPage={currentPage}
      pageSize={24}
    />
  );
}
