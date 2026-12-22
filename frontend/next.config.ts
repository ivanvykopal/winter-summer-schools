import type { NextConfig } from "next";

// GitHub Pages serves the site under the repository name.
const basePath = "/winter-summer-schools";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // Next.js does not add basePath to fetch() URLs.
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
