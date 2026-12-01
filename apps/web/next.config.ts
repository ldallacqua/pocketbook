import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-hosted on the Mac mini inside Docker: ship the minimal standalone server.
  output: "standalone",
  poweredByHeader: false,
  // Workspace packages are published as TypeScript source.
  transpilePackages: ["@pocketbook/core"],
  typedRoutes: true,
};

export default nextConfig;
