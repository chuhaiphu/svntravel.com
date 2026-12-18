const { defineConfig } = require('jest');

// ─── Root orchestrator ────────────────────────────────────────────────────────
// Holds NOTHING about how tests run — no transform, no environment.
// Each workspace declares its own, because they genuinely differ
// api is node + ts-jest; web is next/jest.
//
// A new workspace joins by adding one line to `projects` plus its own jest.config.js.
module.exports = defineConfig({
  /**
   *  Jest will copy the root-level configuration to each child configuration during the test run,
   *  resolving its values in the child's context.
   *
   * - When running `npx jest` from root, Jest scans these specified folders,
   *   loads their local `jest.config.js` files, and runs them in parallel workers.
   *
   * - `<rootDir>` define in `projects` will point to the child's root directory.
   */
  projects: [
    '<rootDir>/packages/permission',
    '<rootDir>/packages/contract',
    '<rootDir>/apps/api',
    '<rootDir>/apps/web',
  ],

  /**
   * Allows the test suite to pass when no .spec files are found.
   *
   * - Prevents Jest from failing with exit code 1 when a registered project
   *   contains no test files matching its `testMatch` pattern.
   *
   * - Root-only setting, ignored by Jest if placed in project-level configs.
   */
  passWithNoTests: true,

  /**
   * The directory where Jest should output its coverage files
   */
  coverageDirectory: '<rootDir>/coverage',
});
