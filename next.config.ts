import type { NextConfig } from "next";
const isProd = process.env.NODE_ENV === 'production';

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  output: 'export', // Enable static exports
  basePath: isProd ? '/dIgimon-time-stranger/' : '',
  assetPrefix: isProd ? '/dIgimon-time-stranger/' : '',
  images: {
    unoptimized: true, // Required for static export
  },
};

export default nextConfig;
