import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["test/js/**/*.test.js"],
    restoreMocks: true,
  },
});
