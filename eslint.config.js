import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/', 'varianten/', '.agents/', '.claude/skills/', 'test-results/', 'vergleich/'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['**/*.{js,mjs}'], languageOptions: { globals: globals.node } },
  {
    // Spielregeln bleiben ohne Phaser, damit sie schnell und ohne Browser testbar sind.
    files: ['src/core/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['phaser', '**/scenes/*'] }] },
  },
);
