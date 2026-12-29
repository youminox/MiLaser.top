import { NextResponse } from "next/server";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET() {
  const items = getPublishedArticleIndex().filter((a) => a.type === "transactional");
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    items
      .map(
        (a) =>
          `  <url><loc>${SITE_URL}/${a.slug}/</loc><lastmod>${a.updatedAt || a.releaseAt}</lastmod><priority>0.8</priority></url>`
      )
      .join("\n") +
    `\n</urlset>\n`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
