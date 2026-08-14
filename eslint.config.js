import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default [
  {
    ignores: [
      "dist",
      ".agents",
      ".codex",
      ".impeccable",
      ".tmp",
      "node_modules",
      "playwright-report",
      "test-results"
    ]
  },
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: "latest",
        ecmaFeatures: { jsx: true },
        sourceType: "module"
      }
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      ...reactRefresh.configs.vite.rules,
      "no-unused-vars": [
        "error",
        {
          "varsIgnorePattern": "^[A-Z_]",
          "argsIgnorePattern": "^[A-Z_]"
        }
      ]
    }
  }
  ,
  {
    files: ["api/**/*.js", "server/**/*.js", "tests/**/*.js", "*.config.js"],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser
      }
    }
  }
];
