/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    cpus: 1,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.builder.io",
        pathname: "/api/v1/image/assets/**",
      },
      {
        protocol: "https",
        // Keep support for legacy public image URLs until those files are migrated.
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "jelajahbrebes.my.id" }],
        destination: "https://www.jelajahbrebes.my.id/:path*",
        permanent: true,
      },
      {
        source: '/',
        destination: '/dashboard',
        permanent: false, // Set false agar tidak di-cache permanen oleh browser
      },
    ];
  },
};

export default nextConfig;
