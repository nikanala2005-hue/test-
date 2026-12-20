import type { NextConfig } from "next";

// The preview proxy forwards the page's own public origin; Next's dev asset/HMR
// requests and Server Actions must be allowed for it (a bare "*" does not match).
const allowedDevOrigins = ["localhost:3000", "127.0.0.1:3000"];
const serverActionsAllowedOrigins = ["localhost:3000", "127.0.0.1:3000"];

if (process.env.BASE44_PUBLIC_HOST_SUFFIX) {
  const previewOrigin = `3000-${process.env.BASE44_PUBLIC_HOST_SUFFIX}`;
  allowedDevOrigins.push(previewOrigin);
  serverActionsAllowedOrigins.push(previewOrigin);
}

// The sandbox host rotates, so only the wildcard suffix is stable.
if (process.env.BASE44_SANDBOX_HOST_DOMAIN) {
  serverActionsAllowedOrigins.push(`*.${process.env.BASE44_SANDBOX_HOST_DOMAIN}`);
}

const nextConfig: NextConfig = {
  allowedDevOrigins,
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    serverActions: {
      bodySizeLimit: "8mb",
      allowedOrigins: serverActionsAllowedOrigins,
    },
  },
};

export default nextConfig;
