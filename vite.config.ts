import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  ...(mode === "video-review" ? {
    optimizeDeps: { include: ["mediabunny"] },
    server: { proxy: { "/api": "http://127.0.0.1:4182", "/media": "http://127.0.0.1:4182" } },
  } : {}),
}));
