import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optional separate build folder, e.g. to run a second dev server side by side.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    // Admin uploads are stored in Vercel Blob.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  webpack: (config, { dev }) => {
    if (dev) {
      // SQLite writes (dev.db + journal) and uploads must not trigger recompiles / page reloads.
      config.watchOptions = {
        ...config.watchOptions,
        ignored: ["**/node_modules/**", "**/.git/**", "**/prisma/*.db*", "**/public/uploads/**", "**/scripts/.tmp/**"],
      };
    }
    return config;
  },
};

export default nextConfig;
