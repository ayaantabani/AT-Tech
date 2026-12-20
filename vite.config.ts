import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// `base` defaults to '/' for Vercel, Netlify, and custom domains. A GitHub
// Pages project site can set VITE_BASE_PATH=/repository-name/ at build time;
// the router reads import.meta.env.BASE_URL so page links keep working too.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = env.VITE_BASE_PATH || '/';

  return {
    base,
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        // Local full-stack development: `vercel dev` serves the API on 3000.
        '/api': 'http://localhost:3000',
      },
    },
    preview: {
      port: 4173,
    },
  };
});
