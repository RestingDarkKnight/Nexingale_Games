import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Workspace packages ship TypeScript source, so Next compiles them.
  transpilePackages: ['@trading-arena/contracts', '@trading-arena/engine'],
  poweredByHeader: false,
};

export default nextConfig;
