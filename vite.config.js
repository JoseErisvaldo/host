import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";

export default defineConfig(() => {
  const remoteOnboard =
    process.env.VITE_REMOTE_ONBOARD_URL ||
    "http://localhost:5171/assets/remoteEntry.js";
  const remoteAcesso =
    process.env.VITE_REMOTE_ACESSO_URL ||
    "http://localhost:5172/assets/remoteEntry.js";

  return {
    plugins: [
      react(),
      federation({
        name: "host",
        remotes: {
          mfeOnboard: remoteOnboard,
          mfeAcesso: remoteAcesso,
        },
        shared: ["react", "react-dom"],
      }),
    ],
    server: {
      port: 4170,
      strictPort: true,
      cors: true,
    },
    preview: {
      port: 5170,
      strictPort: true,
    },
    build: {
      target: "esnext",
      minify: false,
      cssCodeSplit: false,
    },
  };
});
