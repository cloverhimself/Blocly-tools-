import { OfflineWebpackPlugin } from "./scripts/offline-webpack-plugin.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: "/tools/youtube-downloader", destination: "/tools/media-downloader", permanent: true }];
  },
  webpack(config, { dev, isServer }) {
    if (!dev && !isServer) config.plugins.push(new OfflineWebpackPlugin());
    return config;
  },
};

export default nextConfig;
