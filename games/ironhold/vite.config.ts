import { defineConfig } from 'vite';

export default defineConfig({
  base: '/ironhold/',
  server: {
    port: 5174,
    strictPort: true,
    // The page is normally opened through the portal's proxy, so point the HMR
    // client straight at this server.
    hmr: { clientPort: 5174 },
  },
});
