/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable ESLint during build for faster deployment
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Disable TypeScript checking during build (optional - remove if you want type checking)
  typescript: {
    ignoreBuildErrors: true,
  },
  // Updated experimental config to fix warnings
  experimental: {
    // Remove deprecated options that cause warnings
  },
  // Remove deprecated generateStaticParams option
  // Force server-side rendering
  output: 'standalone',
  // Custom webpack config to handle problematic imports
  webpack: (config, { isServer, dev }) => {
    // Disable static optimization in webpack
    config.optimization = config.optimization || {};
    config.optimization.usedExports = false;
    config.optimization.sideEffects = false;
    
    // Add module resolution aliases
    config.resolve.alias = {
      ...config.resolve.alias,
      '@/lib/supabase': require('path').resolve('./src/lib/supabase'),
    };
    
    if (!isServer) {
      // Don't resolve native modules on the client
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
        bcrypt: false,
        'bcryptjs': false,
      };
    }

    // Handle bcrypt module
    config.externals = config.externals || [];
    if (isServer) {
      config.externals.push({
        bcrypt: 'commonjs bcrypt',
        'mongodb-client-encryption': 'commonjs mongodb-client-encryption',
      });
    }
    
    return config;
  },
  // Move serverComponentsExternalPackages to root level
  serverExternalPackages: ['bcrypt', 'mongodb-client-encryption'],
  // Add module path aliases
  async rewrites() {
    return {
      afterFiles: [
        // Handle module path aliases
        { source: '/@/lib/supabase', destination: '/src/lib/supabase' },
        { source: '/@/components', destination: '/src/components' }
      ]
    };
  }
};

export default nextConfig; 