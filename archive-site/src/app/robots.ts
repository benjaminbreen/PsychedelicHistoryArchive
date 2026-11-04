import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  // Filter/search permutations of /archive are near-infinite; individual
  // sources are reachable through /archive/[slug] and the sitemap.
  const disallow = ["/admin", "/admin/", "/archive?", "/archive-search"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow
      },
      {
        userAgent: ["OAI-SearchBot", "ChatGPT-User", "GPTBot"],
        allow: "/",
        disallow
      }
    ],
    sitemap: absoluteUrl("/sitemap.xml")
  };
}
