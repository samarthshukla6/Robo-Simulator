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
      {
        hostname: 'lh3.googleusercontent.com',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  // Production optimizations
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  
  // Exclude large AI packages from output file tracing (Next.js 15.5.9+)
  // This prevents these packages from being included in the serverless function package size calculation
  // Note: Packages are still available at runtime from node_modules (installed by Vercel)
  // Dynamic imports in API routes will load these packages from node_modules at runtime
  outputFileTracingExcludes: {
    '*': [
      'node_modules/@built-in-ai/**',
      'node_modules/@huggingface/**',
      'node_modules/@mlc-ai/**',
      'node_modules/@napi-rs/**',
      'node_modules/@tybys/**',
      'node_modules/@unrs/**',
      'node_modules/@emnapi/**',
    ],
  },
  
  // Note: We rely on dynamic imports in API routes + outputFileTracingExcludes
  // Dynamic imports prevent bundling at build time
  // outputFileTracingExcludes prevents packages from being included in serverless function size
  // No webpack externals needed - they cause issues with client-side SSR code
  
  // Security headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          }
        ],
      },
    ];
  },
};

export default nextConfig;
