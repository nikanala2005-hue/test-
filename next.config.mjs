/** @type {import('next').NextConfig} */
const allowedDevOrigins = [];

// Preview-only: the sandbox serves the app through a proxied public origin.
if (process.env.BASE44_PREVIEW_MODE === '1' && process.env.BASE44_PUBLIC_HOST_SUFFIX) {
  allowedDevOrigins.push(`3000-${process.env.BASE44_PUBLIC_HOST_SUFFIX}`);
}

const nextConfig = {
  reactStrictMode: true,
  allowedDevOrigins,
  images: {
    unoptimized: true,
  },
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    serverActions: { bodySizeLimit: '8mb' },
  },
};

export default nextConfig;
