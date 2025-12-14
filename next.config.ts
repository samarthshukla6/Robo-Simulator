import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: 'cdn.auth0.com',
      },
      {
        hostname: 's.gravatar.com',
      },
      {
        hostname: 'avatars.githubusercontent.com',
      },
      {
        hostname: 'avatar.vercel.sh',
      },
    ],
  },
};

export default nextConfig;
