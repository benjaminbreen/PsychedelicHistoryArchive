import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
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
