const { defineConfig } = require('jest');

module.exports = defineConfig({
  // Allows for a label to be printed alongside a test while it is running.
  // This becomes more useful in multi-project repositories,
  // `jest --selectProjects <displayName>` to run tests for a specific project.
  displayName: 'api',

  // The root directory that Jest should scan for tests and modules within.
  // Using '<rootDir>' as a string token in other path-based configuration will refer back to this value.
  rootDir: '.',
  testEnvironment: 'node',

  // The glob patterns Jest uses to detect test files.
  // Two kinds, two homes
  //   src/   — unit tests, beside the file under test
  //   test/  — architecture tests, rules about the codebase with no single file under test
  testMatch: ['<rootDir>/src/**/*.spec.ts', '<rootDir>/test/**/*.spec.ts'],

  // The Prisma client is generated into src/, so it sits inside the testMatch glob above.
  // It ships its own .spec-shaped fixtures and is never ours to test.
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/src/persistence/prisma/generated/'],

  /**
   * Jest runs the code in project as JavaScript, hence a transformer is needed
   * if we use some syntax not supported by Node (such as TypeScript, JSX, Vue templates).
   */
  // This package is `"type": "module"`, so .ts sources compile to ESM. Jest must be told twice:
  //   extensionsToTreatAsEsm — treat .ts as ESM (it already infers .js from package.json type)
  //   useESM                 — make ts-jest emit ESM instead of CommonJS
  // The runner also needs Node's `--experimental-vm-modules`, set on the test scripts at the repo root.
  extensionsToTreatAsEsm: ['.ts'],
  transform: {
    // Matches all .ts files and compiles them in-memory using ts-jest,
    //
    // with the tsconfig.json in this package as the compiler config.
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json', useESM: true }],
  },

  /**
   * Jest resolves the way Node does, sorting every import string into one of three kinds:
   *   './media.service.js'    RELATIVE — a file, found from the importing file's own folder
   *   '/Users/me/app/x'       ABSOLUTE — a file, found from the filesystem root
   *   'zod'                   BARE     — a package name, looked up in node_modules
   *
   * Three of our import shapes need rewriting before Jest can find them on disk.
   *
   * ─── Example A — the '#src/…' subpath import ─────────────────────────────────
   *   '#src/_common/constants/error.constant.js'  →  <rootDir>/src/_common/constants/error.constant
   *
   * '#src/*' is a Node subpath import declared in this package's package.json. At runtime Node
   * resolves it to ./dist/*; tests must reach the .ts SOURCE instead, which is what this line does.
   * It also drops the '.js', because on disk the file is still .ts.
   *
   * ─── Example B — workspace packages ──────────────────────────────────────────
   *   '@svntravel/contract'    →  /…/packages/contract/src/index.ts
   *   '@svntravel/permission'  →  /…/packages/permission/src/index.ts
   *
   * Pointing at source, not dist, means a test never needs `npm run build:packages` first.
   *
   * ─── Example C — relative imports, ours and Prisma's ─────────────────────────
   *   './internal/class.js'  →  ./internal/class
   *
   * ESM spells a sibling module WITH its '.js' extension, and that is what both our own sources
   * and the generated Prisma client emit. The file on disk is .ts, so the extension comes back off
   * here. Scoped to relative paths, so a real dependency named '*.js' is untouched.
   */
  moduleNameMapper: {
    '^@svntravel/contract$': '<rootDir>/../../packages/contract/src/index.ts',
    '^@svntravel/permission$': '<rootDir>/../../packages/permission/src/index.ts',
    '^#src/(.*)\\.js$': '<rootDir>/src/$1',
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
});
