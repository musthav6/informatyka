import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// npm run build        → ../u/        (сторінки уроків v2 на сайті: /informatyka/u/?l=7-13)
// npm run build:single → dist-single/ (один index.html: офлайн-копія й перегляд у Claude)
export default defineConfig(({ mode }) => {
  const single = mode === "single";
  return {
    base: "./",
    plugins: [react(), tailwindcss(), ...(single ? [viteSingleFile()] : [])],
    server: { fs: { allow: [".."] } },
    build: { outDir: single ? "dist-single" : "../u", emptyOutDir: true, target: "es2020" },
  };
});
