import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'Python Scripts', 'src/assets', 'public'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  { languageOptions: { globals: globals.browser } },
  { files: ['*.config.{js,ts}', 'scripts/**/*.ts'], languageOptions: { globals: globals.node } },
);
