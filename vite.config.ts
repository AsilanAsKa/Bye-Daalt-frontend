import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Backend-ийн CORS зөвхөн 5173-ыг зөвшөөрдөг тул өөр порт руу бүү шилж.
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
});
