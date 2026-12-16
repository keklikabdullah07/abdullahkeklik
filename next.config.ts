import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Imaj icin standalone cikti; yerel calistirmada devre disi.
  output: process.env.OUTPUT_STANDALONE === "true" ? "standalone" : undefined,
  outputFileTracingRoot: path.join(__dirname),
  reactStrictMode: true,
};

export default nextConfig;
