/** @type {import('next').NextConfig} */
const nextConfig = {
  // Force dynamic rendering for pages that use Supabase
  // This prevents build-time errors when env vars are not set
  experimental: {
    // Enable PPR for better performance
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
};

export default nextConfig;
