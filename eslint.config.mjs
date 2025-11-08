// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import importPlugin from 'eslint-plugin-import';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default [
  {
    ignores: ['eslint.config.mjs'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      sourceType: 'commonjs',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      import: importPlugin,
    },
  },
  {
    rules: {
      // TypeScript rules
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
      
      // Prettier
      "prettier/prettier": ["error", { endOfLine: "auto" }],
      
      // Import ordering rules
      'import/order': [
        'error',
        {
          groups: [
            'builtin',        // Node.js built-in modules
            'external',       // npm packages
            'internal',       // Internal modules
            'parent',         // Parent directories
            'sibling',        // Same directory
            'index',          // Index files
          ],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
      'import/newline-after-import': 'error',
      'import/no-duplicates': 'error',
      
      // Padding rules - empty lines before statements
      'padding-line-between-statements': [
        'error',
        // Empty line before return statements
        { blankLine: 'always', prev: '*', next: 'return' },
        // Empty line before if/for/while/switch/try statements
        { blankLine: 'always', prev: '*', next: ['if', 'for', 'while', 'switch', 'try'] },
        // Empty line after if/for/while/switch/try blocks
        { blankLine: 'always', prev: ['if', 'for', 'while', 'switch', 'try'], next: '*' },
        // Empty line before class/function declarations
        { blankLine: 'always', prev: '*', next: ['class', 'function'] },
        // Empty line after variable declarations block
        { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
      ],
    },
  },
];
