import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import react from "@vitejs/plugin-react";
import unocss from "unocss/vite";
import tailwindcss from "@tailwindcss/vite";
import autoImport from "unplugin-auto-import/vite";
import path from "path";

export default defineConfig({
  plugins: [
    unocss(),
    tailwindcss(),
    react(),
    autoImport({
      imports: ["react"],
      dts: "src/auto-imports.d.ts",
      dirs: ["src/aakash/hooks", "src/aakash/stores", "src/aakash/components/**"],
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      "@aakash": path.resolve(__dirname, "./src/aakash"),
    },
  },
});
