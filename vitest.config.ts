import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["scripts/**/*.test.ts", "tests/unit/**/*.test.ts"],
    fileParallelism: false,
    poolOptions: {
      threads: {
        singleThread: true,
      },
    },
  },
  // tsconfig "jsx": "preserve" altında esbuild varsayılan olarak klasik (React.createElement)
  // dönüşümüne düşer; sunucu-taraflı bileşen testleri için otomatik runtime gerekir.
  esbuild: {
    jsx: "automatic",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
