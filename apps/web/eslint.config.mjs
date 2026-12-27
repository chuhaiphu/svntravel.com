import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettierConfig from 'eslint-config-prettier';
import checkFile from 'eslint-plugin-check-file';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  {
    languageOptions: {
      parserOptions: {
        // Every relative path in `project` below is resolved against this directory.
        //
        // Default value is the ESLint config file's directory.
        // ! But in a monorepo, it breaks because several workspaces become competing candidates.
        // `import.meta.dirname` = this file's own directory (CommonJS spells it `__dirname`).
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  {
    // — File naming ─────
    // e.g. `user-card.tsx` ✓   `UserCard.tsx` ✗   `_base.ts` ✓ (leading `_` allowed for shared core files)
    files: ['**/*.{ts,tsx}'],
    // skip the App Router folder — Next owns those names (`page`/`layout`/`[param]`/`(group)`).
    ignores: ['**/app/**'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        // `?(_)` = optional leading underscore, then kebab-case words.
        { '**/*.{ts,tsx}': '?(_)+([a-z0-9])*(-+([a-z0-9]))' },
        // ignore the role suffix (.interface / .type / …) — only the base name is checked
        { ignoreMiddleExtensions: true },
      ],
    },
  },

  {
    // ─── Symbol naming ─────────────────────────────
    // Interfaces are PascalCase with NO `I`-prefix — e.g. `UserCard` ✓   `IUserCard` ✗
    // 'error' because dropping the legacy `I`-prefix is a hard convention, not a suggestion.
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'interface',
          format: ['PascalCase'],
          // `^I[A-Z]` matches `IUser` but not real words like `Item`/`Image`, so those aren't flagged.
          custom: { regex: '^I[A-Z]', match: false },
        },
      ],
      // ──— Import order ──────────────────────────────
      // 'warn' (not 'error') so it is auto-fixable guidance and never blocks the lint gate.
      // Groups separated by a blank line and sorted A→Z within each group:
      //   import { useState } from 'react';        // external
      //   import { http } from '@/lib/http';       // internal (the `@/*` alias)
      //   import { styles } from './styles';       // parent/sibling/index
      'import/order': [
        'warn',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index']],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
    },
  },

  {
    // ─── Import zones ──────────────────────────────
    // The landing and the cms never import each other, so one side's JavaScript never ships with the other.
    // The shared tier serves both, so it imports neither.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          basePath: import.meta.dirname,
          zones: [
            {
              target: [
                './src/app/(landing)',
                './src/components/landing',
                './src/providers/landing',
              ],
              from: [
                './src/app/cms',
                './src/components/cms',
                './src/providers/cms',
                './src/stores/cms',
              ],
              message: 'Landing imports only landing code and the shared layers below it.',
            },
            {
              target: [
                './src/app/cms',
                './src/components/cms',
                './src/providers/cms',
                './src/stores/cms',
              ],
              from: [
                './src/app/(landing)',
                './src/components/landing',
                './src/providers/landing',
              ],
              message: 'CMS imports only CMS code and the shared layers below it.',
            },
            {
              target: [
                './src/app/*.{ts,tsx}',
                './src/components/primitive',
                './src/hooks/*.{ts,tsx}',
                './src/providers/*.{ts,tsx}',
                './src/stores/*.{ts,tsx}',
              ],
              from: [
                './src/app/(landing)',
                './src/app/cms',
                './src/components/cms',
                './src/components/landing',
                './src/providers/cms',
                './src/providers/landing',
                './src/stores/cms',
              ],
              message: 'A shared layer serves both sides, so it imports neither.',
            },
          ],
        },
      ],
    },
  },

  {
    files: ['src/components/primitive/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['next', 'next/*'],
              message:
                'A primitive is plain React; the Next.js part belongs to the component that uses it.',
            },
          ],
        },
      ],
    },
  },

  prettierConfig,

  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Jest loads its config with `require`, which `no-require-imports` forbids for app code.
    'jest.config.js',
  ]),
]);

export default eslintConfig;
