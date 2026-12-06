import eslintReact from "@eslint-react/eslint-plugin";
import js from "@eslint/js";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import formatjs from "eslint-plugin-formatjs";
import { importX } from "eslint-plugin-import-x";
import prettierRecommended from "eslint-plugin-prettier/recommended";
import { reactRefresh } from "eslint-plugin-react-refresh";
import globals from "globals";
import { config, configs as tsConfigs } from "typescript-eslint";

export default config(
  { ignores: ["build/", "node_modules/", "coverage/", "openspec/"] },
  js.configs.recommended,
  tsConfigs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    ...eslintReact.configs["recommended-typescript"],
  },
  importX.flatConfigs.recommended,
  importX.flatConfigs.react,
  importX.flatConfigs.typescript,
  {
    settings: {
      "import-x/resolver-next": [createTypeScriptImportResolver()],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}", "test/**/*.{ts,tsx}"],
    languageOptions: {
      globals: globals.browser,
    },
    plugins: {
      "react-refresh": reactRefresh.plugin,
      formatjs,
    },
    rules: {
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "formatjs/enforce-id": [
        "error",
        {
          idInterpolationPattern: "[sha512:contenthash:base64:6]",
          idWhitelist: ["^[A-Z][A-Za-z0-9]*(\\.[A-Za-z0-9]+)+$"],
        },
      ],
      "formatjs/enforce-default-message": ["error", "literal"],
      "formatjs/no-invalid-icu": "error",
      "formatjs/no-literal-string-in-jsx": "off",
    },
  },
  {
    files: ["*.{js,cjs,ts}", "scripts/**/*.ts"],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    rules: {
      "comma-dangle": ["error", "always-multiline"],
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-duplicate-imports": ["error", { includeExports: true }],
      "import-x/no-relative-packages": "error",
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: "default",
          format: ["camelCase"],
          leadingUnderscore: "forbid",
          trailingUnderscore: "forbid",
        },
        {
          selector: ["import", "parameter", "variable", "function"],
          format: ["camelCase", "PascalCase"],
          leadingUnderscore: "forbid",
          trailingUnderscore: "forbid",
        },
        {
          selector: "variable",
          modifiers: ["const", "exported"],
          format: ["PascalCase", "UPPER_CASE", "camelCase"],
          leadingUnderscore: "forbid",
          trailingUnderscore: "forbid",
        },
        {
          selector: "variable",
          modifiers: ["const", "global"],
          format: ["camelCase", "PascalCase", "UPPER_CASE"],
        },
        { selector: "typeLike", format: ["PascalCase"] },
        { selector: "enumMember", format: ["PascalCase"] },
        {
          selector: ["objectLiteralProperty", "typeProperty"],
          format: null,
        },
      ],
    },
  },
  prettierRecommended,
);
