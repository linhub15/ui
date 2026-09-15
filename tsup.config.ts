import { defineConfig } from "tsup";

export default defineConfig({
  entry: [
    "src/index.ts",
    "src/components/button.tsx",
    "src/components/form_field.tsx",
    "src/components/label.tsx",
    "src/components/link.tsx",
    "src/components/text_input.tsx",
  ],
  format: ["esm"],
  sourcemap: true,
  clean: false,
  splitting: false,
  external: ["react", "react-dom"],
});
