import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig([
  { files: ["**/*.{ts,tsx}"], languageOptions: { parser: tseslint.parser } },
  globalIgnores([".next/**", "node_modules/**", "drizzle/**"])
]);
