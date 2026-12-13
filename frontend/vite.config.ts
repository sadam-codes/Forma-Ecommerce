import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [tailwindcss()],
    server: {
      proxy: {
        "/api/v1": {
          target: env.API_TARGET || "http://localhost:3000",
          changeOrigin: true,
        },
      },
    },
  };
});
