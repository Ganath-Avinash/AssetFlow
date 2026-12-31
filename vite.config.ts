import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    // Builds static files, so any static host can serve it: a ready-made start page,
    // and one shell (_shell.html) for every other address.
    tanstackStart({
      spa: { enabled: true, maskPath: "/?shell" },
      prerender: { enabled: true, crawlLinks: false, autoStaticPathsDiscovery: false },
      pages: [{ path: "/" }],
    }),
    react(),
  ],
  server: { port: 8080 },
});
