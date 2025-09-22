import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    reporters: "default",
    globals: false,
    pool: "threads",
    poolOptions: {
      threads: {
        singleThread: true,
      },
    },
    include: ["**/*.test.ts"],
    exclude: ["dist/**", "node_modules/**"],
  },
});
