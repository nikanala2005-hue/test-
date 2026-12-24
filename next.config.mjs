const previewMode = process.env.BASE44_PREVIEW_MODE === '1';
const previewSuffix = process.env.BASE44_PUBLIC_HOST_SUFFIX;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  // The sandbox preview serves the app through a proxy on the public host, so Next
  // must accept that origin for dev assets and HMR. Only active in preview mode.
  allowedDevOrigins: previewMode && previewSuffix ? [`3000-${previewSuffix}`] : [],
};

export default nextConfig;
