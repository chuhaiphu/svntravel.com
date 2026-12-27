import path from 'node:path';

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  output: 'standalone',
  // Standalone tracing defaults to this app's folder, which leaves out external
  // workspace packages (../../packages/*) and root dependencies.
  // Setting root to monorepo root (../../) ensures all shared code is copied.
  // (__dirname is valid here because Next.js transpiles next.config.ts to CJS).
  outputFileTracingRoot: path.join(__dirname, '../../'),
  reactCompiler: true,
  // An empty VERSION in .env becomes undefined,
  // because next dev never starts React in the browser when deploymentId is an empty string.
  deploymentId: process.env.VERSION?.replace(/\./g, '-') || undefined,
  devIndicators: {
    position: 'bottom-right',
  },
  typedRoutes: true,
  experimental: {
    serverActions: {
      bodySizeLimit: '6mb',
    },
    turbopackFileSystemCacheForDev: false,
  },
  agentRules: false,
  images: {
    // For `/_next/image?url=https://cms-media.svntravel.com/a.jpg&w=256&q=75`,
    // this app downloads a.jpg from https://cms-media.svntravel.com and resizes it.
    // remotePatterns decides which hosts this app may download from.
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cms-media.svntravel.com',
        pathname: '/**',
      },
    ],
    localPatterns: [
      {
        pathname: '/**',
      },
    ],
    unoptimized: process.env.NODE_ENV === 'development',
  },

  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
};

export default nextConfig;
