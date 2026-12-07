import { defineConfig } from "vite";

// JSX is compiled by Vite's built-in esbuild, so no extra plugin is needed.
export default defineConfig({
  esbuild: {
    jsx: "automatic",
    loader: "jsx",
    include: /src\/.*\.jsx?$/,
  },
  server: { port: 5173 },
});
