const { defineConfig } = require('jest');

// Constant tests — pure data, no DI, no I/O.
// `<rootDir>` is this package, not the repo root (Jest rebinds it per project).
module.exports = defineConfig({
  displayName: 'permission',

  rootDir: '.',
  testEnvironment: 'node',

  testMatch: ['<rootDir>/src/**/*.spec.ts', '<rootDir>/test/**/*.spec.ts'],

  // This package is `"type": "module"`, so .ts sources compile to ESM. Jest needs telling twice:
  //   extensionsToTreatAsEsm — treat .ts as ESM
  //   useESM                 — make ts-jest emit ESM
  // The runner also needs Node's `--experimental-vm-modules`, set on the test scripts at the repo root.
  extensionsToTreatAsEsm: ['.ts'],

  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json', useESM: true }],
  },

  // ESM spells a sibling module WITH its '.js' extension, but on disk the file is still .ts.
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
});
