import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    // The preview proxy reaches the dev server through a rotating sandbox host,
    // so host checking is relaxed only inside the Base44 preview environment.
    allowedHosts: process.env.BASE44_PREVIEW_MODE === '1' ? true : undefined,
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://localhost:8000',
        changeOrigin: false,
      },
    },
  },
});
