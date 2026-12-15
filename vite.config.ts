import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Put the big libraries in their own files so the browser can cache them
        // and the first page load stays small.
        manualChunks(id: string) {
          if (id.includes('node_modules/three') || id.includes('@react-three')) return 'three';
          if (id.includes('node_modules/konva') || id.includes('react-konva')) return 'konva';
        },
      },
    },
  },
});