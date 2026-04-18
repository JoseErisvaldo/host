import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";
import {
  buildFederationRemotes,
  getMissingRemoteEnvKeys,
} from "./src/remotes.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const remotes = buildFederationRemotes(env);

  const isVercelBuild = process.env.VERCEL === "1";
  const missingRemoteEnvKeys = getMissingRemoteEnvKeys(env);

  if (isVercelBuild && missingRemoteEnvKeys.length > 0) {
    throw new Error(
      `Defina as variaveis de ambiente obrigatorias no host: ${missingRemoteEnvKeys.join(
        ", ",
      )}.`,
    );
  }

  return {
    plugins: [
      react(),
      federation({
        name: "host",
        remotes,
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
