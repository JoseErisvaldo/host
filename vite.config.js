import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";

function normalizeRemoteUrl(value) {
  if (!value) {
    return value;
  }

  const normalized = value.trim().replace(/\/$/, "");
  return normalized.endsWith(".js")
    ? normalized
    : `${normalized}/assets/remoteEntry.js`;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const remoteOnboard = normalizeRemoteUrl(env.VITE_REMOTE_ONBOARD_URL);
  const remoteAcesso = normalizeRemoteUrl(env.VITE_REMOTE_ACESSO_URL);

  const isVercelBuild = process.env.VERCEL === "1";

  if (isVercelBuild && (!remoteOnboard || !remoteAcesso)) {
    throw new Error(
      "Defina VITE_REMOTE_ONBOARD_URL e VITE_REMOTE_ACESSO_URL no build de producao do host.",
    );
  }

  const remotes = {
    mfeOnboard:
      remoteOnboard || "http://localhost:5171/assets/remoteEntry.js",
    mfeAcesso: remoteAcesso || "http://localhost:5172/assets/remoteEntry.js",
  };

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
