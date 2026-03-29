import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3004,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,          // no sourcemaps in production
    minify: 'esbuild',
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor:   ['react', 'react-dom'],
          charts:   ['recharts'],
          icons:    ['react-icons'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
  preview: {
    port: 4173,
  },
})
