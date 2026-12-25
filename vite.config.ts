import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ mode }) => {
  // Contact details come from VITE_CONTACT_PHONE / VITE_CONTACT_EMAIL / VITE_WHATSAPP_NUMBER (.env or Vercel).
  // Defaults are written back to process.env so both import.meta.env and %VITE_*% in index.html see them.
  const env = loadEnv(mode, process.cwd(), "VITE_");
  process.env.VITE_CONTACT_PHONE = env.VITE_CONTACT_PHONE || "9724617640";
  process.env.VITE_CONTACT_EMAIL = env.VITE_CONTACT_EMAIL || "info@khambhatikites.shop";
  process.env.VITE_WHATSAPP_NUMBER = env.VITE_WHATSAPP_NUMBER || `91${process.env.VITE_CONTACT_PHONE}`;

  return {
    plugins: [
      TanStackRouterVite({ routesDirectory: "./src/routes", generatedRouteTree: "./src/routeTree.gen.ts" }),
      react(),
      tailwindcss(),
      tsconfigPaths(),
    ],
    server: {
      proxy: {
        // Forward /api/* to the Express backend (backend/src/index.js on port 3001)
        // Run `npm run dev:api` in a separate terminal before `npm run dev`
        "/api": {
          target: "http://localhost:3001",
          changeOrigin: true,
        },
      },
    },
  };
});
