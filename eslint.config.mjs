import js from "@eslint/js";
import globals from "globals";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  js.configs.recommended,
  {
    files: ["src/**/*.{js,jsx}"],
    languageOptions: {
      globals: { ...globals.browser, ...globals.es2021 },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: { "no-unused-vars": "off" },
  },
  {
    files: ["server/**/*.js"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["vite.config.mjs"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["scripts/seed-content.mjs", "src/lib/mongodb.js"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["scripts/ui-smoke.mjs"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  globalIgnores(["node_modules/**", "dist/**", "build/**", "coverage/**"]),
]);
