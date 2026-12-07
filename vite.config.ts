import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// portless 等工具通过环境变量注入端口与主机；未注入时保持 Vite 默认行为。
const port = Number(process.env.PORT) || undefined;
const host = process.env.HOST || undefined;

const ignorePatterns = [".upstream/**", "dist/**", "public/**", "src/generated/**", "README.md"];

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port, host, strictPort: Boolean(port) },
  preview: { port, host, strictPort: Boolean(port) },
  fmt: { ignorePatterns },
  lint: {
    ignorePatterns,
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
});
