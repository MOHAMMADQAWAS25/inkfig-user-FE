import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  build: { rollupOptions: { input: ["index.html", "tour.html"] } },
  optimizeDeps: { exclude: ["@ffmpeg/ffmpeg"], ...(mode === "video-review" ? { include: ["mediabunny"] } : {}) },
  ...(mode === "video-review" ? {
    server: { proxy: { "/api": "http://127.0.0.1:4182", "/media": "http://127.0.0.1:4182" } },
  } : {}),
}));
