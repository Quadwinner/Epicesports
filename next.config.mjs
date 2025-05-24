/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Warning: This allows production builds to successfully complete even if
    // your project has TypeScript errors.
    ignoreBuildErrors: true,
  },
  // Completely disable static optimization
  experimental: {
    appDir: true,
    serverComponentsExternalPackages: [],
  },
  // Force all pages to be dynamic
  generateStaticParams: false,
  // Disable static exports
  trailingSlash: false,
  // Custom webpack config to handle problematic imports
  webpack: (config, { isServer, dev }) => {
    if (!isServer) {
      // Don't resolve 'fs' module on the client to prevent this error on build
      config.resolve.fallback = {
        fs: false,
        net: false,
        tls: false,
        dns: false,
        child_process: false,
        '@mapbox/node-pre-gyp': false,
        'canvas': false,
        'mongodb-client-encryption': false,
        aws4: false,
      };
    }
    
    // Ignore problematic chunks during build
    if (!dev && !isServer) {
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          ...config.optimization.splitChunks,
          cacheGroups: {
            ...config.optimization.splitChunks.cacheGroups,
            default: false,
            vendors: false,
          },
        },
      };
    }
    
    return config;
  },
};

export default nextConfig; 