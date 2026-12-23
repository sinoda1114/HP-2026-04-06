import solid from "vite-plugin-solid";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [solid()],
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    globalSetup: ["./tests/build-site.ts"],
    // site.test.ts は dist/ を読むので、import の依存関係だけでは --changed の対象に入らない。
    forceRerunTriggers: [
      ...configDefaults.forceRerunTriggers,
      "**/{src,content,public,scripts}/**",
    ],
  },
});
