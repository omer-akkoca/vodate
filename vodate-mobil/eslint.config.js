// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const boundaries = require("eslint-plugin-boundaries");
const prettierConfig = require("eslint-config-prettier/flat");

// Which features a feature may import (only through its `index.ts`).
// Mirrors the "Mimari" section of CLAUDE.md; change both together.
const FEATURE_DEPENDENCIES = {
  auth: [],
  profile: ["auth", "notifications"],
  onboarding: ["auth", "profile", "explore"],
  home: ["auth", "profile", "notifications"],
  explore: [],
  messages: ["auth"],
  notifications: ["auth"],
};

const featureIndex = (names) => ({
  to: {
    element: {
      type: "feature",
      captured: { feature: names },
      fileInternalPath: "index.{ts,tsx}",
    },
  },
});

const allowTypes = (types) =>
  types.map((type) => ({ to: { element: { type } } }));

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "react-native",
              importNames: ["Text"],
              message:
                "Use Text from @src/shared/ui so typography is managed in one place.",
            },
          ],
        },
      ],
    },
  },
  // Layers: app → store → features → shared / core (see CLAUDE.md "Mimari").
  {
    files: ["app/**/*.{ts,tsx}", "src/**/*.{ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "import/resolver": {
        typescript: { project: "./tsconfig.json" },
      },
      "boundaries/elements": [
        { type: "app", pattern: "app", partialMatch: false },
        { type: "store", pattern: "src/store", partialMatch: false },
        {
          type: "feature",
          pattern: "src/features/*",
          capture: ["feature"],
          partialMatch: false,
        },
        { type: "shared", pattern: "src/shared", partialMatch: false },
        { type: "core", pattern: "src/core", partialMatch: false },
        { type: "assets", pattern: "assets", partialMatch: false },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          message:
            '{{ from.element.type }} → {{ to.element.type }} import is not allowed (CLAUDE.md "Mimari"). Move the code instead of loosening the rule.',
          policies: [
            {
              from: { element: { type: "app" } },
              allow: [
                ...allowTypes(["store", "shared", "core", "assets"]),
                featureIndex("*"),
              ],
            },
            {
              from: { element: { type: "store" } },
              allow: [...allowTypes(["core"]), featureIndex("*")],
            },
            ...Object.entries(FEATURE_DEPENDENCIES).map(([feature, deps]) => ({
              from: { element: { type: "feature", captured: { feature } } },
              allow: [
                ...allowTypes(["shared", "core", "assets"]),
                ...(deps.length > 0 ? [featureIndex(deps)] : []),
              ],
            })),
            {
              from: { element: { type: "shared" } },
              allow: allowTypes(["core", "assets"]),
            },
          ],
        },
      ],
    },
  },
  // Turns off stylistic rules that conflict with Prettier; keep last.
  prettierConfig,
]);
