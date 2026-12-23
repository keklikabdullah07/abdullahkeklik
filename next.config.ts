import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Imaj icin standalone cikti; yerel calistirmada devre disi.
  output: process.env.OUTPUT_STANDALONE === "true" ? "standalone" : undefined,
  outputFileTracingRoot: path.join(__dirname),
  reactStrictMode: true,
  // Spec 0038: ürün adı değişti; eski proje adresi kalıcı olarak yenisine gider.
  async redirects() {
    return [{ source: "/works/rehabis", destination: "/works/rehasyon", permanent: true }];
  },
};

export default nextConfig;
