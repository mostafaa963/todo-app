import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps the build portable: it works from a repo subpath
// (https://user.github.io/repo/) and from any static host.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  // The API's own launchSettings.json listens on http://localhost:5003.
  // Proxying in dev means the browser talks to one origin, so no CORS setup
  // is needed while developing locally.
  const proxyTarget = env['VITE_API_PROXY_TARGET'] ?? 'http://localhost:5003';
  const proxy = { '/api': { target: proxyTarget, changeOrigin: true, secure: false } };

  return {
    base: './',
    plugins: [react()],
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
    build: { outDir: 'dist', target: 'es2022' },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      restoreMocks: true,
    },
  };
});
