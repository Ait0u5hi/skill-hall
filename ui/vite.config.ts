// Builds the React web view into the package's web folder as fixed names (next.html is written by hand): next.js
// and next.css. One chunk, no inline script, no modulepreload polyfill, no source maps, so the page runs under the
// unchanged policy (script-src 'self'; style-src 'self'; require-trusted-types-for 'script'). Tailwind compiles the
// exported theme (src/design/theme.css) and the kit's classes into next.css.
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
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
        // Minified, but one statement per line: the repo's leak gate reads files line by line, and one
        // 200 KB line hides real findings and trips on library text (React's table of input types reads
        // as a key and secret value once the spaces between its entries are gone).
        minify: { compress: true, mangle: true, codegen: { removeWhitespace: false } },
      },
    },
  },
});
