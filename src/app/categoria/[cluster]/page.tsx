import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) return {};
  return {
    title: `${cluster.name}: Comparativas y Guías`,
    description: cluster.description,
    alternates: { canonical: `${SITE_URL}/categoria/${cluster.id}/` },
    openGraph: {
      title: cluster.name,
      description: cluster.description,
      url: `${SITE_URL}/categoria/${cluster.id}/`,
    },
  };
}

export default async function ClusterPage({
  params,
  searchParams,
}: {
  params: Promise<{ cluster: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { cluster: clusterId } = await params;
  const { page } = await searchParams;
  const cluster = getClusterById(clusterId);
  if (!cluster) notFound();

  const articles = getPublishedArticlesByCluster(cluster.id);
  const currentPage = Math.max(1, Number(page) || 1);

  return (
    <ClusterHubView
      cluster={cluster}
      title={cluster.name}
      description={cluster.description}
      articles={articles}
      basePath={`/categoria/${cluster.id}/`}
      currentPage={currentPage}
      pageSize={24}
    />
  );
}
