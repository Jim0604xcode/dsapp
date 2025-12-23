import globals from 'globals';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import js from '@eslint/js';
import { FlatCompat } from '@eslint/eslintrc';
import typescriptEslint from '@typescript-eslint/eslint-plugin';
import typescriptParser from '@typescript-eslint/parser';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';

// Fix package issue
// const GLOBALS_BROWSER_FIX = Object.assign({}, globals.browser, {
//   AudioWorkletGlobalScope: globals.browser['AudioWorkletGlobalScope '],
// });
// delete GLOBALS_BROWSER_FIX['AudioWorkletGlobalScope '];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
  allConfig: js.configs.all,
});

export default [
  ...compat.extends(
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:@typescript-eslint/recommended-requiring-type-checking',
    'plugin:react-hooks/recommended',
    'plugin:react/recommended',
  ),
  {
    files: ['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx'],
    languageOptions: {
      // ecmaVersion: 2020,
      // sourceType: 'module',
      globals: {
        // ...GLOBALS_BROWSER_FIX,
        ...globals.node,
        React: 'writable',
      },
      parser: typescriptParser,
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: __dirname,
      },
    },
    plugins: {
      '@typescript-eslint': typescriptEslint,
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      'import/extensions': 'off',
      'operator-linebreak': 'off',
      'react/react-in-jsx-scope': 'off',
      'react/require-default-props': 'off',
      'react/jsx-closing-bracket-location': 'off',
      'react/jsx-props-no-spreading': 'off',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
  {
    ignores: [
      'eslint.config.js',
      '.prettierrc.js',
      'scripts/**/*.js',
      'metro.config.js',
      'babel.config.js',
      'tailwind.config.js',
      'app.config.js',
      'plugins/withAuthgearManifest.js',
      'plugins/withAppFlyerFixManifest.js',
      'android/*',
      'ios/*',
    ],
  },
];
