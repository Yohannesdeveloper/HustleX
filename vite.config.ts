import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

// Try to read port from port.json, fallback to 5000
function getBackendPort(): number {
  try {
    const portFile = path.join(__dirname, 'port.json')
    if (fs.existsSync(portFile)) {
      const portData = JSON.parse(fs.readFileSync(portFile, 'utf-8'))
      if (portData.port) {
        return portData.port
      }
    }
  } catch (error) {
    // Ignore errors, use default
  }
  return 5000 // Default port
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
  ],
  optimizeDeps: {
    include: ['emoji-picker-react'],
    exclude: []
  },
  resolve: {
    dedupe: ['emoji-picker-react'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'redux-vendor': ['@reduxjs/toolkit', 'react-redux'],
          'motion-vendor': ['framer-motion'],
          'gsap-vendor': ['gsap'],
          'icons-vendor': ['lucide-react', 'react-icons'],
          'i18n-vendor': ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
          'network-vendor': ['axios', 'socket.io-client'],
        },
      },
    },
  },
  server: {
    port: 3000,
    host: 'localhost',
    proxy: {
      '/api': {
        target: `http://127.0.0.1:${getBackendPort()}`, // Auto-detected port
        changeOrigin: true,
        secure: false,
      },
      '/uploads': {
        target: `http://127.0.0.1:${getBackendPort()}`,
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
