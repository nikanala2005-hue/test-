import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The preview proxy forwards requests with the sandbox host, and Vite gates
// unknown Host headers. __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS (set by the
// Base44 sandbox) is appended to allowedHosts by Vite >= 6.1.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
    watch: { usePolling: true },
  },
})
