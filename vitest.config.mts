import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolves the `@/` imports from tsconfig.json, so no plugin is needed.
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    // Only so React Testing Library can clean the DOM after each test. Tests
    // still import `describe`, `it` and `expect` from "vitest".
    globals: true,
  },
});
