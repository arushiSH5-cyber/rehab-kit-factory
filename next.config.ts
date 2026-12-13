import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Factory Droid SDK spawns the droid CLI and the local board uses node:sqlite: keep both unbundled.
  serverExternalPackages: ["@factory/droid-sdk", "@vercel/board"],
};

export default nextConfig;
