const { defineConfig } = require('jest');

// Schema tests — pure Zod, no DI, no I/O.
// `<rootDir>` is this package, not the repo root (Jest rebinds it per project).
module.exports = defineConfig({
  // Allows for a label to be printed alongside a test while it is running.
  // This becomes more useful in multi-project repositories,
  // `jest --selectProjects <displayName>` to run tests for a specific project.
  displayName: 'contract',

  // The root directory that Jest should scan for tests and modules within.
  // Using '<rootDir>' as a string token in other path-based configuration will refer back to this value.
  rootDir: '.',
  testEnvironment: 'node',

  // The glob patterns Jest uses to detect test files.
  // Two kinds, two homes
  //   src/   — unit tests, beside the file under test
  //   test/  — architecture tests, rules about the codebase with no single file under test
  testMatch: ['<rootDir>/src/**/*.spec.ts', '<rootDir>/test/**/*.spec.ts'],

  /**
   * Jest runs the code in project as JavaScript, hence a transformer is needed
   * if we use some syntax not supported by Node (such as TypeScript, JSX, Vue templates).
   */
  // This package is `"type": "module"`, so .ts sources compile to ESM. Jest needs telling twice:
  //   extensionsToTreatAsEsm — treat .ts as ESM
  //   useESM                 — make ts-jest emit ESM
  // The runner also needs Node's `--experimental-vm-modules`, set on the test scripts at the repo root.
  extensionsToTreatAsEsm: ['.ts'],

  transform: {
    // Matches all .ts files and compiles them in-memory using ts-jest,
    // with the tsconfig.json in this package as the compiler config.
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json', useESM: true }],
  },

  // ESM spells a sibling module WITH its '.js' extension, but on disk the file is still .ts.
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
});
