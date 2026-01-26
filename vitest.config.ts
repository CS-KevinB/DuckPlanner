// root/vitest.config.ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    projects: [
      {
        test: {
          name: "frontend",
          root: "./frontend",
          environment: "jsdom",
          include: ["**/*.{test,spec}.{ts,tsx}"],
          setupFiles: ["./vitest.setup.ts"],
        },
      },
      {
        test: {
          name: "backend",
          root: "./backend",
          environment: "node",
          include: ["./backend/**/*.{test,spec}.{ts}"],
          setupFiles: ["./vitest.setup.ts"],
        },
      },
    ],
  },
});
