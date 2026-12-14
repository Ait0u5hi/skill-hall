// Builds the React web view into the package's web folder as three fixed names (next.html is written by hand):
// next.js and next.css. One chunk, no inline script, no modulepreload polyfill, no source maps, so the page runs
// under the unchanged policy (script-src 'self'; style-src 'self'; require-trusted-types-for 'script').
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "../src/skill_hall/web",
    emptyOutDir: false,
    sourcemap: false,
    modulePreload: { polyfill: false },
    cssCodeSplit: false,
    rollupOptions: {
      input: "src/main.tsx",
      output: {
        entryFileNames: "next.js",
        assetFileNames: "next[extname]",
        inlineDynamicImports: true,
      },
    },
  },
});
