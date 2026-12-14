import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    zod: "src/zod.ts",
    "class-validator": "src/class-validator.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  external: ["zod", "class-validator"],
});