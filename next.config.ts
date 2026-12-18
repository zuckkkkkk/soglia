import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Export statico: gira su Vercel, Netlify, GitHub Pages o qualsiasi hosting di file.
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
