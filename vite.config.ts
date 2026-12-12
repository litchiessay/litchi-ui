import path from "node:path"
import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: { react: ["react", "react-dom/client"] },
      },
    },
  },
  resolve: {
    alias: [
      {
        find: "@/components/ui",
        replacement: path.resolve(__dirname, "./registry/ui"),
      },
      {
        find: "@/lib",
        replacement: path.resolve(__dirname, "./registry/lib"),
      },
      {
        find: "@/theme",
        replacement: path.resolve(__dirname, "./registry/theme"),
      },
      {
        find: "@site",
        replacement: path.resolve(__dirname, "./site"),
      },
      {
        find: "@",
        replacement: path.resolve(__dirname, "./registry"),
      },
    ],
  },
})
