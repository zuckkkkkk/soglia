import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Server Node autonomo: serve le pagine e genera la voce narrante (/api/voce).
  output: "standalone",
  // librerie lato server caricate da node_modules (websocket verso le voci di Edge)
  serverExternalPackages: ["msedge-tts", "ws"],
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
