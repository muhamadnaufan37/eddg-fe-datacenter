import { copyFile } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import viteCompression from "vite-plugin-compression";

const copyHtaccessPlugin = () => {
  let projectRoot = process.cwd();
  let buildOutput = resolve(projectRoot, "dist");

  return {
    name: "copy-root-htaccess",
    apply: "build" as const,
    configResolved(config: { root: string; build: { outDir: string } }) {
      projectRoot = config.root;
      buildOutput = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      await copyFile(
        resolve(projectRoot, ".htaccess"),
        resolve(buildOutput, ".htaccess"),
      );
    },
  };
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), copyHtaccessPlugin(), viteCompression()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("node_modules/motion") || id.includes("node_modules/framer-motion")) {
            return "vendor-motion";
          }
          if (id.includes("node_modules/gsap") || id.includes("node_modules/lenis")) {
            return "vendor-scroll";
          }
          if (id.includes("node_modules/primereact")) {
            return "vendor-primereact";
          }
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/react-router")
          ) {
            return "vendor-react";
          }
          return undefined;
        },
      },
    },
  },
});
