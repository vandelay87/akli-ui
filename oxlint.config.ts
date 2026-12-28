import { defineConfig, type OxlintConfig } from "oxlint";

const base: OxlintConfig = {
  plugins: ["typescript", "import"],
  categories: {
    correctness: "error",
    suspicious: "error",
    perf: "error",
  },
  rules: {
    "func-style": ["error", "expression"],
    "prefer-arrow-callback": "error",
    "typescript/consistent-type-imports": "error",
    "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    "import/namespace": ["error", { allowComputed: true }],
    "no-underscore-dangle": "off",

    "no-case-declarations": "error",
    "no-empty": "error",
    "no-fallthrough": "error",
    "no-prototype-builtins": "error",
    "no-redeclare": "error",
    "no-regex-spaces": "error",
    "no-useless-assignment": "error",
    "no-array-constructor": "error",
    "typescript/ban-ts-comment": "error",
    "typescript/no-empty-object-type": "error",
    "typescript/no-explicit-any": "error",
    "typescript/no-namespace": "error",
    "typescript/no-require-imports": "error",
    "typescript/no-unsafe-function-type": "error",
  },
};

const typeAware: OxlintConfig = {
  plugins: ["typescript"],
  options: { typeAware: true },
  rules: {
    "no-implied-eval": "off",

    "typescript/no-misused-promises": "error",
    "typescript/no-unsafe-argument": "error",
    "typescript/no-unsafe-assignment": "error",
    "typescript/no-unsafe-call": "error",
    "typescript/no-unsafe-member-access": "error",
    "typescript/no-unsafe-return": "error",
    "typescript/only-throw-error": "error",
    "typescript/prefer-promise-reject-errors": "error",
    "typescript/require-await": "error",
    "typescript/restrict-plus-operands": "error",
  },
};

const react: OxlintConfig = {
  plugins: ["react", "jsx-a11y"],
  settings: { react: { version: "19" } },
  rules: {
    "react/display-name": "error",
    "react/no-unescaped-entities": "error",
    "react/no-unknown-property": "error",
    "react/require-render-return": "error",
    "react/react-in-jsx-scope": "off",
    "react/jsx-no-target-blank": "off",
    "jsx-a11y/prefer-tag-over-role": "off",
    "import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],

    "react/rules-of-hooks": "error",
    "react/exhaustive-deps": "warn",
    "react/hooks": "off",
    "react/exhaustive-effect-dependencies": "off",
    "react/incompatible-library": "warn",
    "react/unsupported-syntax": "warn",

    "react/only-export-components": ["warn", { allowConstantExport: true }],

    "jsx-a11y/alt-text": "error",
    "jsx-a11y/anchor-has-content": "error",
    "jsx-a11y/anchor-is-valid": "error",
    "jsx-a11y/aria-activedescendant-has-tabindex": "error",
    "jsx-a11y/aria-props": "error",
    "jsx-a11y/aria-proptypes": "error",
    "jsx-a11y/aria-role": "error",
    "jsx-a11y/aria-unsupported-elements": "error",
    "jsx-a11y/autocomplete-valid": "error",
    "jsx-a11y/click-events-have-key-events": "error",
    "jsx-a11y/heading-has-content": "error",
    "jsx-a11y/html-has-lang": "error",
    "jsx-a11y/iframe-has-title": "error",
    "jsx-a11y/img-redundant-alt": "error",
    "jsx-a11y/interactive-supports-focus": "error",
    "jsx-a11y/label-has-associated-control": "error",
    "jsx-a11y/media-has-caption": "error",
    "jsx-a11y/mouse-events-have-key-events": "error",
    "jsx-a11y/no-access-key": "error",
    "jsx-a11y/no-autofocus": "error",
    "jsx-a11y/no-distracting-elements": "error",
    "jsx-a11y/no-interactive-element-to-noninteractive-role": "error",
    "jsx-a11y/no-noninteractive-element-interactions": "error",
    "jsx-a11y/no-noninteractive-element-to-interactive-role": "error",
    "jsx-a11y/no-noninteractive-tabindex": "error",
    "jsx-a11y/no-redundant-roles": "error",
    "jsx-a11y/no-static-element-interactions": "error",
    "jsx-a11y/role-has-required-aria-props": "error",
    "jsx-a11y/role-supports-aria-props": "error",
    "jsx-a11y/scope": "error",
    "jsx-a11y/tabindex-no-positive": "error",
  },
};

const vitest: OxlintConfig = {
  plugins: ["vitest"],
  rules: {
    "vitest/no-disabled-tests": "warn",
    "vitest/no-identical-title": "error",
    "vitest/no-import-node-test": "error",
    "vitest/no-interpolation-in-snapshots": "error",
    "vitest/no-mocks-import": "error",
    "vitest/no-unneeded-async-expect-function": "error",
    "vitest/prefer-called-exactly-once-with": "error",
    "vitest/require-mock-type-parameters": "off",
  },
  overrides: [
    {
      files: ["**/*.test.{ts,tsx}"],
      env: { vitest: true },
      rules: {
        "vitest/expect-expect": ["error", { assertFunctionNames: ["expect*"] }],
        "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_|^mock" }],
      },
    },
  ],
};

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
