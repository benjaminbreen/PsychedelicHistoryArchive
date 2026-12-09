import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  async redirects() {
    // The MKULTRA Index is a static site in public/mkultra with relative links, so it needs its index file in the URL.
    return [{ source: "/mkultra", destination: "/mkultra/index.html", permanent: false }];
  },
  async rewrites() {
    return {
      // /archive is static and filters client-side; only text search needs a server render.
      beforeFiles: [
        {
          source: "/archive",
          has: [{ type: "query", key: "q" }],
          destination: "/archive-search"
        }
      ]
    };
  }
};

export default nextConfig;
