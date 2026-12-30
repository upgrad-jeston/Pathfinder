import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Standalone dev/build for the SOT Pathfinders portal. Tailwind 4 runs through PostCSS
// (see postcss.config.js), matching the LMS the portal was lifted from.
export default defineConfig({
  plugins: [react()],
  server: { port: 3010 },
});
