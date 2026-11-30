import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The FastAPI backend has no CORS middleware, so in development the
// browser talks to Vite (same origin) and Vite forwards /api/* to FastAPI.
// It defaults to port 8000. To point at another backend, set API_URL first.
const apiTarget = process.env.API_URL || "http://localhost:8000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: apiTarget,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
