// @ts-check
import withNuxt from "./.nuxt/eslint.config.mjs";
// @ts-ignore
import eslintConfigPrettier from "eslint-config-prettier";

export default withNuxt([
  {
    ignores: ["types/**/*"],
  },
  {
    rules: {
      "no-self-compare": "error",
      "@typescript-eslint/no-explicit-any": "off",
      "vue/multi-word-component-names": "off",
    },
  },
  eslintConfigPrettier,
]);
