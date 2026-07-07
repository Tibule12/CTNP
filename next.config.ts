import type { NextConfig } from "next";
import { dirname } from "path";
import { fileURLToPath } from "url";

const projectRoot = dirname(fileURLToPath(import.meta.url));
const isGitHubPages = process.env.GITHUB_PAGES === "true";
const repoBasePath = process.env.NEXT_PUBLIC_BASE_PATH;

const nextConfig: NextConfig = {
  outputFileTracingRoot: projectRoot,
  ...(isGitHubPages
    ? {
        output: "export",
        trailingSlash: true,
        basePath: repoBasePath || undefined,
        assetPrefix: repoBasePath || undefined,
        images: {
          unoptimized: true,
        },
      }
    : {}),
};

export default nextConfig;
