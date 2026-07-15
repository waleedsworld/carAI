import { defineConfig } from "vitest/config";
import path from "path";

// Dedicated configuration for the unit-test runner. Kept separate from the
// Vite build config so test-only settings never leak into production bundles.
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    globals: false,
  },
});
