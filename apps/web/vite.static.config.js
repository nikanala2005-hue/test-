// Build config for the plain-HTML static demo package (see scripts/export-static.mjs).
// It differs from the normal dev/build config in three ways:
//   1. `react-router-dom` is aliased to src/static/router-static.jsx, which swaps
//      BrowserRouter for an in-memory router seeded from the .html file that was
//      opened and renders hrefs that point at those .html files.
//   2. The bundle is emitted as one classic IIFE script, so it also runs when
//      index.html is opened straight from disk (file:// blocks ES modules).
//   3. Assets use fixed, relative paths (assets/js, assets/css) instead of hashes.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// The dev container exports NODE_ENV=development; the demo package must be a
// production build, so the JSX runtime and React are emitted for production.
process.env.NODE_ENV = 'production';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react()],
  // public/ is copied by scripts/export-static.mjs into assets/img + assets/fonts.
  publicDir: false,
  define: {
    // Library builds leave process.env.NODE_ENV alone; without this the browser
    // bundle would keep React's development code and reference a missing `process`.
    'process.env.NODE_ENV': '"production"',
  },
  resolve: {
    alias: [{ find: /^react-router-dom$/, replacement: here('./src/static/router-static.jsx') }],
  },
  build: {
    outDir: 'dist-static/site',
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    target: 'es2019',
    lib: {
      entry: here('./src/main.jsx'),
      name: 'AutoDriveDemo',
      formats: ['iife'],
      fileName: () => 'assets/js/app.js',
    },
    rollupOptions: {
      output: {
        assetFileNames: (info) =>
          info.name && info.name.endsWith('.css') ? 'assets/css/app.css' : 'assets/[name][extname]',
      },
    },
  },
});
