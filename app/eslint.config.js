import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import boundaries from 'eslint-plugin-boundaries';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'dev-dist', 'coverage', 'node_modules'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['src/**/*.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      boundaries,
    },
    settings: {
      'boundaries/elements': [
        { type: 'models', pattern: 'src/models/*' },
        { type: 'logic', pattern: 'src/logic/**/*' },
        { type: 'wire', pattern: 'src/wire/*' },
        { type: 'adapters', pattern: 'src/adapters/*' },
        { type: 'controllers', pattern: 'src/controllers/*' },
        { type: 'diplomat_ui', pattern: 'src/diplomat/ui_in/**/*' },
        { type: 'diplomat_out', pattern: 'src/diplomat/*_out.ts' },
        { type: 'entry', pattern: 'src/main.tsx' },
        { type: 'tests', pattern: 'tests/**/*' },
      ],
      'boundaries/include': ['src/**/*', 'tests/**/*'],
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          rules: [
            { from: 'models', allow: ['models'] },
            { from: 'logic', allow: ['models', 'logic'] },
            { from: 'wire', allow: ['wire'] },
            { from: 'adapters', allow: ['models', 'wire', 'logic', 'adapters'] },
            { from: 'controllers', allow: ['models', 'logic', 'adapters', 'diplomat_out', 'controllers'] },
            { from: 'diplomat_out', allow: ['models', 'wire', 'diplomat_out'] },
            { from: 'diplomat_ui', allow: ['models', 'adapters', 'controllers', 'diplomat_ui', 'diplomat_out'] },
            { from: 'entry', allow: ['diplomat_ui'] },
            { from: 'tests', allow: ['models', 'logic', 'wire', 'adapters', 'controllers', 'diplomat_out'] },
          ],
        },
      ],
    },
  },
  {
    files: ['src/logic/**/*.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use RngPort injetado em logic/.' },
        { object: 'Date', property: 'now', message: 'Injete timestamps por parâmetro em logic/.' },
      ],
    },
  },
);
