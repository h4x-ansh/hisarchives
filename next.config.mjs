import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  // Thumbnails from Discord activity on /live go through this site, because Discord may block other sites from drawing them.
  images: { remotePatterns: [{ protocol: "https", hostname: "media.discordapp.net", pathname: "/external/**" }] },
  // Old addresses of pages that moved or were removed.
  async redirects() {
    return [
      { source: "/activity", destination: "/journal", permanent: false },
      { source: "/now/:path*", destination: "/", permanent: false },
      { source: "/timeline", destination: "/", permanent: false },
      { source: "/archives/:slug", destination: "/archives", permanent: false },
      { source: "/gallery", destination: "/", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "https://hisarchives.xyz" },
          { key: "Access-Control-Allow-Methods", value: "GET,POST,OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type" },
        ],
      },
    ];
  },
};

export default nextConfig;
