import { defineConfig } from "astro/config";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  site: "https://mglsj.eu.org",
  vite: { plugins: [tailwind()] },
});
