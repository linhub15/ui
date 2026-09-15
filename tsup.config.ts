import { defineConfig } from "tsup";

export default defineConfig({
  entry: [
    "src/index.ts",
    "src/components/button.tsx",
    "src/components/link.tsx",
    "src/components/text-input.tsx",
  ],
  format: ["esm"],
  sourcemap: true,
  clean: false,
  splitting: false,
  external: ["react", "react-dom"],
});
