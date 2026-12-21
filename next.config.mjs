import { OfflineWebpackPlugin } from "./scripts/offline-webpack-plugin.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack(config, { dev, isServer }) {
    if (!dev && !isServer) config.plugins.push(new OfflineWebpackPlugin());
    return config;
  },
};

export default nextConfig;
