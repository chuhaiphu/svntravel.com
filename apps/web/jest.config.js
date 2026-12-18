const { defineConfig } = require('jest');
const nextJest = require('next/jest');

const createJestConfig = nextJest({ dir: __dirname });

module.exports = createJestConfig(
  defineConfig({
    displayName: 'web',

    rootDir: '.',
    testEnvironment: 'node',
    testMatch: ['<rootDir>/src/**/*.spec.ts'],

    // `next build` copies the whole workspace into .next/standalone, package.json included.
    // Jest's module map indexes by package name, so the copy collides with the real one:
    //   "Haste module naming collision: web".
    // Nothing under .next/ is a source file — keep it out of the map entirely.
    modulePathIgnorePatterns: ['<rootDir>/.next/'],

    transformIgnorePatterns: ['/packages/[^/]+/dist/'],

    // Jest never reads tsconfig `paths`, so the '@/…' alias is restated here.
    moduleNameMapper: {
      '^@/(.*)$': '<rootDir>/src/$1',
    },
  }),
);
