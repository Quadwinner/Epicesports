/** @type {import('next').NextConfig} */
const nextConfig = {
  // Remove eslint and typescript ignore flags for production safety
  // Force dynamic rendering for all pages
  experimental: {
    appDir: true,
    serverComponentsExternalPackages: [],
    // Disable static optimization completely
    isrMemoryCacheSize: 0,
  },
  // Disable all static generation
  generateStaticParams: false,
  // Force server-side rendering
  output: 'standalone',
  // Custom webpack config to handle problematic imports
  webpack: (config, { isServer, dev }) => {
    // Disable static optimization in webpack
    config.optimization = config.optimization || {};
    config.optimization.usedExports = false;
    config.optimization.sideEffects = false;
    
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
    
    return config;
  },
};

export default nextConfig; 