/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    forceSwcTransforms: true,
  },
  
  // API configuration
  // Development: http://localhost:3000/api/v1
  // Production: https://api.velled.com/api/v1 (from .env.production)
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1',
  },

  // Image domains for video thumbnails
  images: {
    domains: ['localhost', 'picsum.photos', 'backend', 'api.velled.com'],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    unoptimized: true, // TEMPORARY: Skip optimization for external images
    remotePatterns: [
      // Development - localhost
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3000',
        pathname: '/storage/**',
      },
      // Development - Docker
      {
        protocol: 'http',
        hostname: 'backend',
        port: '3000',
        pathname: '/storage/**',
      },
      // Production - api.velled.com
      {
        protocol: 'https',
        hostname: 'api.velled.com',
        pathname: '/storage/**',
      },
      // External
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        pathname: '/**',
      },
    ],
  },

  // Headers for video streaming
  async headers() {
    return [
      {
        source: '/videos/:path*',
        headers: [
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'require-corp',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
        ],
      },
    ];
  },

  // Proxy API requests to backend (ONLY for development in Docker)
  // In production, frontend calls api.velled.com directly
  async rewrites() {
    // Only use rewrites in development with Docker
    if (process.env.NODE_ENV === 'production') {
      return [];
    }
    
    return [
      {
        source: '/api/v1/:path*',
        destination: 'http://backend:3000/api/v1/:path*',
      },
      {
        source: '/storage/:path*',
        destination: 'http://backend:3000/storage/:path*',
      },
    ];
  },
  
  // Output configuration - standalone for Docker production
  output: 'standalone',
  
  // TypeScript configuration
  typescript: {
    // Ignore build errors in production (we test in dev)
    ignoreBuildErrors: process.env.NODE_ENV === 'production',
  },
  
  // ESLint configuration
  eslint: {
    // Ignore ESLint errors in production build
    ignoreDuringBuilds: process.env.NODE_ENV === 'production',
  },
  
  // Build configuration
  generateBuildId: async () => {
    return 'production-build-' + Date.now();
  },
  
};

module.exports = nextConfig;
