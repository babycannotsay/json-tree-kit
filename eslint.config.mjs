import js from '@eslint/js';
import globals from 'globals';

const shared = {
  ...js.configs.recommended,
  languageOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  rules: {
    ...js.configs.recommended.rules,
    'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^_' }],
    'no-empty': ['error', { allowEmptyCatch: true }],
    'no-regex-spaces': 'off',
    'prefer-const': ['error', { destructuring: 'all' }],
  },
};

export default [
  {
    ignores: ['node_modules/**', 'dist/**', 'examples/html/**', 'json.zip'],
  },
  {
    ...shared,
    files: ['src/**/*.js', 'plugins/**/*.js'],
    languageOptions: {
      ...shared.languageOptions,
      globals: { ...globals.browser, ...globals.es2024, __JSON_TREE_KIT_VERSION__: 'readonly' },
    },
  },
  {
    files: ['src/client/strings-model.js'],
    rules: { 'no-control-regex': 'off' },
  },
  {
    ...shared,
    files: ['scripts/**/*.mjs', 'tests/**/*.mjs', 'eslint.config.mjs'],
    languageOptions: {
      ...shared.languageOptions,
      globals: { ...globals.node, ...globals.browser, ...globals.es2024 },
    },
  },
];
