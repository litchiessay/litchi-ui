import { readdirSync } from "node:fs"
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
      // shadcn installs both sets of primitives into the consumer's UI alias.
      ...readdirSync(path.resolve(__dirname, "registry/ai"))
        .filter((file) => file.endsWith(".tsx"))
        .map((file) => ({
          find: "@/components/ui/" + path.basename(file, ".tsx"),
          replacement: path.resolve(__dirname, "registry/ai", file),
        })),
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
