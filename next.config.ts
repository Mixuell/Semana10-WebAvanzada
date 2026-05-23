import type { NextConfig } from "next";

// Agregar dentro del objeto nextConfig:
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'raw.githubusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'rickandmortyapi.com', // ← agregar esto
      },
    ],
  },
};
export default nextConfig;
