import { defineConfig, globalIgnores } from "eslint/config";
import parser from "eslint-config-next/parser.js";
import nextPlugin from "@next/eslint-plugin-next";

export default defineConfig([
  globalIgnores([".next*/**", "test-results/**", "playwright-report/**", "out/**", "build/**", "next-env.d.ts"]),
  nextPlugin.flatConfig.recommended,
  {
    files: ["**/*.js", "**/*.jsx"],
    languageOptions: {
      parser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        requireConfigFile: false,
        ecmaFeatures: { jsx: true },
        babelOptions: {
          presets: ["next/babel"],
          caller: { supportsTopLevelAwait: true }
        }
      },
      globals: {
        React: "readonly",
        console: "readonly",
        process: "readonly"
      }
    },
    rules: {
      "no-undef": "error",
      "no-unused-vars": "off"
    }
  }
]);
