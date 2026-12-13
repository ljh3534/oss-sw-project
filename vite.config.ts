import { defineConfig } from "vitest/config";

export default defineConfig({
  // GitHub Pages(https://ljh3534.github.io/oss-sw-project/) 하위 경로 배포
  base: process.env.VITE_BASE ?? (process.env.VERCEL ? "/" : "/oss-sw-project/"),
  test: {
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      // main.ts는 DOM 연결부만 있어 단위 테스트 대상에서 뺀다
      exclude: ["src/main.ts", "src/**/*.d.ts"],
      reporter: ["text", "lcov"],
      thresholds: { lines: 90, functions: 90, branches: 85 },
    },
  },
});
