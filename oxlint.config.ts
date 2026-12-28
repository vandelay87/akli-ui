import { base, react, typeAware, vitest } from "@akli-dev/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [base, typeAware, react, vitest],
  plugins: [],
  env: { browser: true },
  overrides: [
    {
      files: ["vite.config.ts", ".storybook/**/*.ts"],
      env: { node: true },
    },
    {
      files: ["tests/setup.ts"],
      rules: {
        "import/no-unassigned-import": ["error", { allow: ["@testing-library/jest-dom"] }],
      },
    },
  ],
});
