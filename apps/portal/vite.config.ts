import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
    // Serve games under the portal's origin in dev, like in production.
    proxy: {
      '/ironhold': 'http://localhost:5174',
    },
  },
});
