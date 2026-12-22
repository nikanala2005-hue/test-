import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const isPreview = process.env.BASE44_PREVIEW_MODE === '1';

// The Base44 preview proxy forwards requests with the sandbox host header and
// sends the browser's Origin as the public preview host, so both must be allowed.
const previewHosts = [
  process.env.BASE44_SANDBOX_HOST_DOMAIN ? `.${process.env.BASE44_SANDBOX_HOST_DOMAIN}` : null,
  process.env.BASE44_PUBLIC_HOST_SUFFIX ? `3000-${process.env.BASE44_PUBLIC_HOST_SUFFIX}` : null,
].filter(Boolean);

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: isPreview && previewHosts.length ? previewHosts : undefined,
    // Bind mounts inside the sandbox need polling for file watching.
    watch: isPreview ? { usePolling: true, interval: 250 } : undefined,
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET || 'http://api:4000',
        changeOrigin: true,
      },
    },
  },
});
