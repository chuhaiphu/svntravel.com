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
  deploymentId: process.env.VERSION?.replace(/\./g, '-'),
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
  images: {
    // For `/_next/image?url=https://cms-media.svntravel.com/a.jpg&w=256&q=75`,
    // this app downloads a.jpg on the host resolved from https://cms-media.svntravel.com and resizes it.
    // Next.js blocks hosts that resolve to a private IP by default.
    // But in our docker-compose.yml extra_hosts configuration,
    // cms-media.svntravel.com is pointed to the host's private IP.
    // So for the images to be served successfully, this flag need to be set to "true".
    // remotePatterns then decides which hosts this app may download from.
    dangerouslyAllowLocalIP: true,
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
