import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from "path"
import tailwindcss from "@tailwindcss/vite"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Development server configuration
  server: {
    port: 5173, // Your React app port

    // Proxy configuration - this is the key part!
    proxy: {
      // Proxy all requests starting with '/api' to your backend server
      '/api': {
        target: 'http://localhost:8080', // Your backend server URL
        changeOrigin: true, // Changes the origin of the host header to the target URL
        secure: false, // Set to true if your backend uses HTTPS

        // Optional: Add custom headers or modify the request
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // Log proxied requests in development
            console.log(`[PROXY] ${req.method} ${req.url} -> ${options.target}${req.url}`);
          });
        },
      },
      // You can add more proxy rules if needed
      // '/uploads': {
      //   target: 'http://localhost:8080',
      //   changeOrigin: true,
      // },
    },
  },

  // Environment variables configuration
  //  define: {
  // Make sure Vite can access environment variables
  //  'process.env': process.env
  // },

  // Build configuration
  build: {
    // Output directory
    outDir: 'dist',
    // Generate source maps for easier debugging
    sourcemap: true,
  },
})
