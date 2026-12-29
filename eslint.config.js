import js from "@eslint/js";
import vitest from "@vitest/eslint-plugin";
import globals from "globals";

// The tests are atomic and readable: one expectation per test, a title that says what is expected, nothing focused or
// skipped, and nothing shared between tests. The shipped scripts under assets/ are not linted here.
export default [
  { ignores: ["node_modules/", "assets/", "spec/", "lib/", "bundle/", "coverage/"] },
  js.configs.recommended,
  {
    files: ["test/**/*.js"],
    plugins: { vitest },
    languageOptions: { globals: { ...globals.node } },
    rules: {
      ...vitest.configs.recommended.rules,
      "vitest/max-expects": ["error", { max: 1 }],
      "vitest/expect-expect": "error",
      "vitest/no-identical-title": "error",
      "vitest/no-focused-tests": "error",
      "vitest/no-disabled-tests": "error",
      "vitest/valid-title": "error",
      "vitest/prefer-lowercase-title": "error",
      "vitest/require-top-level-describe": "error",
      "vitest/no-conditional-tests": "error",
      "vitest/no-conditional-expect": "error",
      "vitest/prefer-hooks-on-top": "error",
      "vitest/consistent-test-it": ["error", { fn: "it" }],
    },
  },
];
