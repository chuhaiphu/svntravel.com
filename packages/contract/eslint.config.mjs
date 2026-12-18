import eslint from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import checkFile from 'eslint-plugin-check-file';
import importPlugin from 'eslint-plugin-import';
import eslintConfigPrettier from 'eslint-config-prettier';

// Flat config = an ordered array of config objects.
// Order matters: a later object overrides an earlier one.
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
  // e.g. `auth.schema.ts` ✓   `authSchema.ts` ✗
  {
    files: ['src/**/*.ts', 'test/**/*.ts'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        { '**/*.ts': 'KEBAB_CASE' },
        // ignore the role suffix (.schema / .interface / .constant / …) — only the base name is checked
        { ignoreMiddleExtensions: true },
      ],
    },
  },

  // ──— Import order ──────────────────────────────
  // 'warn' (not 'error') so it is auto-fixable guidance and never blocks the lint gate.
  // No `internal` pathGroup here: this package imports only externals (`zod`) and relative siblings.
  //   import { z } from 'zod';                  // external
  //   import { trimToNull } from './utils/...'; // parent/sibling/index
  {
    files: ['src/**/*.ts', 'test/**/*.ts'],
    plugins: { import: importPlugin },
    rules: {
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

  // ─── Symbol naming ─────────────────────────────
  {
    files: ['src/**/*.ts', 'test/**/*.ts'],
    rules: {
      '@typescript-eslint/naming-convention': [
        'error',
        // class / interface / type / enum / generic
        { selector: 'typeLike', format: ['PascalCase'] },
        // Interfaces carry NO `I` prefix — e.g. `SignInRequest` ✓   `ISignInRequest` ✗
        // `^I[A-Z]` matches `IUser` but not real words like `Item`/`Image`, so those aren't flagged.
        {
          selector: 'interface',
          format: ['PascalCase'],
          custom: { regex: '^I[A-Z]', match: false },
        },
        // module-level const
        {
          selector: 'variable',
          modifiers: ['const', 'global'],
          format: ['camelCase', 'PascalCase', 'UPPER_CASE'],
        },
        { selector: 'function', format: ['camelCase', 'PascalCase'] },
      ],
    },
  },

  // Turns off every formatting rule that conflicts with Prettier, handing formatting to Prettier.
  // Placed it last so it can override the above.
  eslintConfigPrettier,

  // eslint.config.mjs sits outside tsconfig's `include: ["src"]`, so the type-checked parser
  // can't resolve it — ignore it.
  globalIgnores(['node_modules', 'dist', 'eslint.config.mjs', 'jest.config.cjs']),
);
