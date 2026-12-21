import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

const BACKEND = 'http://localhost:3000';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Forward API calls and uploaded images to the Express backend.
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true },
      '/upload': { target: BACKEND, changeOrigin: true },
    },
  },
});
