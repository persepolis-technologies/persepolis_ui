import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  outputFileTracingIncludes: {
    "/opengraph-image": ["./src/og/**/*"],
    "/twitter-image": ["./src/og/**/*"],
    "/address/*/opengraph-image": ["./src/og/**/*"],
    "/address/*/twitter-image": ["./src/og/**/*"],
  },
};

export default nextConfig;
