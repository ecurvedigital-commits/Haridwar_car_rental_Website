import { SEO_PAGES, SITE } from "@/lib/site";
export default function sitemap() {
  return [
    { url: SITE.url, changeFrequency: "weekly", priority: 1 },
    ...SEO_PAGES.map((p) => ({ url: `${SITE.url}/taxi/${p.slug}`, changeFrequency: "monthly", priority: 0.8 })),
  ];
}
