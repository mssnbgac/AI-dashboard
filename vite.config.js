import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3004,
    open: true,
  },
  build: {
    outDir:   'dist',
    sourcemap: false,
    minify:   'esbuild',
    target:   'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react':   ['react', 'react-dom'],
          'vendor-charts':  ['recharts'],
          'vendor-icons':   ['react-icons', 'lucide-react'],
          'vendor-motion':  ['framer-motion'],
          'vendor-headless':['@headlessui/react'],
        },
      },
    },
    chunkSizeWarningLimit: 700,
  },
  preview: {
    port: 4173,
  },
})
