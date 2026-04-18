export const REMOTE_DEFINITIONS = [
  {
    key: "onboard",
    label: "Sistema de onboard",
    route: "/onboard",
    federationKey: "mfeOnboard",
    envKey: "VITE_REMOTE_ONBOARD_URL",
    localBaseUrl: "http://localhost:5171",
  },
  {
    key: "acesso",
    label: "Sistema de acesso",
    route: "/acesso",
    federationKey: "mfeAcesso",
    envKey: "VITE_REMOTE_ACESSO_URL",
    localBaseUrl: "http://localhost:5172",
  },
  {
    key: "financeiro",
    label: "Sistema financeiro",
    route: "/financeiro",
    federationKey: "mfeFinanceiro",
    envKey: "VITE_REMOTE_FINANCEIRO_URL",
    localBaseUrl: "http://localhost:5173",
  },
];

export const DEFAULT_SYSTEM = REMOTE_DEFINITIONS[0];

export function normalizeRemoteUrl(value) {
  if (!value) {
    return value;
  }

  const normalized = value.trim().replace(/\/$/, "");
  return normalized.endsWith(".js")
    ? normalized
    : `${normalized}/assets/remoteEntry.js`;
}

export function resolveRemoteEntryUrl(remote, envLike) {
  const envValue = normalizeRemoteUrl(envLike?.[remote.envKey]);
  const localValue = normalizeRemoteUrl(remote.localBaseUrl);
  return envValue || localValue;
}

export function buildFederationRemotes(envLike) {
  return Object.fromEntries(
    REMOTE_DEFINITIONS.map((remote) => [
      remote.federationKey,
      resolveRemoteEntryUrl(remote, envLike),
    ]),
  );
}

export function getMissingRemoteEnvKeys(envLike) {
  return REMOTE_DEFINITIONS.filter((remote) => !envLike?.[remote.envKey]).map(
    (remote) => remote.envKey,
  );
}

export function getRemoteDiagnostics(envLike) {
  return REMOTE_DEFINITIONS.map((remote) => {
    const envUrl = envLike?.[remote.envKey];
    return {
      key: remote.key,
      label: remote.label,
      expectedUrl: resolveRemoteEntryUrl(remote, envLike),
      source: envUrl ? "env" : "fallback local",
    };
  });
}
