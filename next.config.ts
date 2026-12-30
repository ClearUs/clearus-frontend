import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Enables unauthorized() and forbidden(), which show app/unauthorized.tsx and app/forbidden.tsx.
    authInterrupts: true,
  },
};

export default nextConfig;
