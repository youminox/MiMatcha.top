import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías, Recetas y Comparativas de Té Matcha`,
  description: `Archivo editorial completo de ${SITE_DOMAIN}: comparativas de marcas de matcha japonés, kits, batidores chasen, espumadores eléctricos, recetas y guías de conservación.`,
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default async function GuiasPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const pageNum = Math.max(1, Number.parseInt(sp?.page || "1", 10) || 1);
  const published = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Todas las guías y comparativas."
      description="Explora todas las comparativas de marcas de té matcha japonés, batidores de bambú chasen, tazones chawan, espumadores eléctricos, recetas en tendencia y guías prácticas activas en MiMatcha.top."
      articles={published}
      basePath="/guias/"
      currentPage={pageNum}
    />
  );
}
