import { defineConfig } from "vite";

// npm 패키지 빌드: coefficients.json 을 번들에 포함한다
export default defineConfig({
  publicDir: false,
  build: {
    outDir: "packages/calculator/dist",
    emptyOutDir: true,
    minify: false,
    lib: { entry: "src/calculator.ts", formats: ["es"], fileName: "calculator" },
  },
});
