import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Server Node autonomo: serve le pagine e genera la voce narrante (/api/voce).
  output: "standalone",
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
