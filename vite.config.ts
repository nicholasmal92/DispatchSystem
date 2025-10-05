import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backend = env.VITE_API_BASE || 'http://localhost:4004/api';
  // If user defines VITE_API_BASE fully qualified, strip trailing /api for proxy target
  let target = backend;
  if (backend.endsWith('/api')) target = backend.slice(0, -4);
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
        }
      }
    }
  }
})
