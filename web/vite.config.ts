import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/zrender/")) return "renderer";
          if (id.includes("/echarts/")) return "charts";
          if (id.includes("/leaflet/")) return "map";
        },
      },
    },
  },
});
