import eslint from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import checkFile from 'eslint-plugin-check-file';
import importPlugin from 'eslint-plugin-import';
import eslintConfigPrettier from 'eslint-config-prettier';

// Flat config = an ordered array of config objects.
// Order matters: a later object overrides an earlier one.
// Each object says which files it targets (`files`, omit = all) and which rules it (de)activates (`rules`).
export default defineConfig(
  // Baseline JS rules from the ESLint team. Everything below builds on top of this.
  eslint.configs.recommended,

  // TS rules that DO need type info. Stronger but slower.
  // Requires the `parserOptions.project` option set in the next block.
  tseslint.configs.recommendedTypeChecked,

  // ESLint and the TypeScript compiler are two separate tools with two separate config files.
  // `eslint.config.mjs` for ESLint and `tsconfig.json` for the TypeScript compiler.
  // This block is the one bridge between them because of `recommendedTypeChecked` above.
  //
  // Why a bridge is needed:
  //   syntax-only (`naming-convention`, `import/order`) read one file at a time, no types needed.
  //   type-aware  (`no-floating-promises`) needs the TYPE behind a name. Take this example:
  //
  //                   this.userService.save(user);        // ← the file being linted
  //
  //               From the text alone ESLint only sees "a method named `save` is called".
  //               Whether that line is a bug depends on what declared in a different file:
  //
  //                   async save(user: User) { … }        // → returns Promise<User>
  //
  //               Linting hopping across files, and into `.d.ts` files inside node_modules.
  //               ESLint cannot do it, so it hands the job to the TypeScript compiler.
  //
  // Which is why typed linting "requires TypeScript to analyze your entire project instead of
  // just the file being linted" — the two options below are what set that up.
  {
    languageOptions: {
      parserOptions: {
        // The anchor: "cd" here first.
        // Every relative path in `project` below is resolved against this directory.
        //
        // Default value is the ESLint config file's directory.
        // ! But in a monorepo, it breaks because several workspaces become competing candidates.
        // `import.meta.dirname` = this file's own directory (CommonJS spells it `__dirname`).
        tsconfigRootDir: import.meta.dirname,

        // The destination, reached from the anchor above: which tsconfig(s) to hand to the compiler.
        project: ['./tsconfig.json'],
      },
    },
  },

  // — File naming  ─────
  // e.g. `create-car.request.dto.ts` ✓   `createCar.dto.ts` ✗
  {
    files: ['src/**/*.ts', 'test/**/*.ts'],
    plugins: { 'check-file': checkFile },
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "Property[key.name='orderBy'] > ObjectExpression",
          message:
            "orderBy must be an array ending in { id: 'asc' } — a tie on a non-unique column has no defined order.",
        },
        {
          selector:
            "Property[key.name='orderBy'] > ArrayExpression > ObjectExpression:last-child:not(:has(Property[key.name='id']))",
          message:
            "orderBy must end with { id: 'asc' } — without it, paginated reads duplicate and skip rows.",
        },
      ],
      'check-file/filename-naming-convention': [
        'error',
        { '**/*.ts': 'KEBAB_CASE' },
        // ignore the role suffix (.request.dto / .guard / …) — only the base name is checked
        { ignoreMiddleExtensions: true },
      ],
    },
  },

  // ──— Import order ──────────────────────────────
  // 'warn' (not 'error') so it is auto-fixable guidance and never blocks `start:dev`'s lint gate.
  // Groups are separated by a blank line and sorted A→Z within each group:
  //   import { join } from 'path';                  // builtin
  //   import { Injectable } from '@nestjs/common';  // external
  //   import { SIGN_IN_THROTTLE } from 'src/...';   // internal (see pathGroups)
  //   import { helper } from './helper';            // parent/sibling/index
  {
    files: ['src/**/*.ts', 'test/**/*.ts'],
    plugins: { import: importPlugin },
    rules: {
      'import/order': [
        'warn',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index']],
          pathGroups: [{ pattern: '#src/**', group: 'internal' }],
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
    },
  },

  // ─── Symbol naming ─────────────────────────────
  // Conservative on purpose: only high-signal selectors, so it does not flood on external object
  // shapes / DTO fields. 'warn' so it guides without blocking the build.
  {
    files: ['src/**/*.ts', 'test/**/*.ts'],
    rules: {
      '@typescript-eslint/naming-convention': [
        'warn',
        // class / interface / type / enum / generic
        { selector: 'typeLike', format: ['PascalCase'] },
        // module-level const
        {
          selector: 'variable',
          modifiers: ['const', 'global'],
          format: ['camelCase', 'PascalCase', 'UPPER_CASE'],
        },
        { selector: 'function', format: ['camelCase', 'PascalCase'] },
        { selector: 'classMethod', format: ['camelCase'] },
      ],
    },
  },

  // Turns off every formatting rule that conflicts with Prettier, handing formatting to Prettier.
  // Placed it last so it can override the above.
  eslintConfigPrettier,

  // Paths ESLint never looks at. The three root configs + the generated client sit outside
  // tsconfig's `include`, so the type-checked parser can't resolve them — ignore them.
  globalIgnores([
    'node_modules',
    'dist',
    'eslint.config.mjs',
    'jest.config.cjs',
    'prisma.config.ts',
    'src/persistence/prisma/generated',
  ]),
);
