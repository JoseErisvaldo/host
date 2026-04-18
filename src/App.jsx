import { Component, Suspense, lazy, useEffect, useState } from "react";
import {
  DEFAULT_SYSTEM,
  REMOTE_DEFINITIONS,
  getRemoteDiagnostics,
} from "./remotes";

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function retryRemoteImport(factory, retries = 2) {
  let latestError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await factory();
    } catch (error) {
      latestError = error;
      if (attempt < retries) {
        await delay(300 * (attempt + 1));
      }
    }
  }

  throw latestError;
}

class RemoteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      const diagnostics = getRemoteDiagnostics(import.meta.env);

      return (
        <div>
          <p>Falha ao carregar microfrontend remoto.</p>
          <p>Verifique se estas URLs respondem 200 com JavaScript:</p>
          <ul>
            {diagnostics.map((item) => (
              <li key={item.key}>
                {item.label}: {item.expectedUrl} ({item.source})
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => window.location.reload()}>
            Recarregar pagina
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const REMOTE_LOADERS_BY_KEY = {
  onboard: () => import("mfeOnboard/App"),
  acesso: () => import("mfeAcesso/App"),
  financeiro: () => import("mfeFinanceiro/App"),
};

const COMPONENT_BY_SYSTEM = Object.fromEntries(
  REMOTE_DEFINITIONS.map((system) => {
    const loader = REMOTE_LOADERS_BY_KEY[system.key];
    const component = loader
      ? lazy(() => retryRemoteImport(loader))
      : () => <p>Remote nao registrado para {system.key}.</p>;
    return [system.key, component];
  }),
);

const ONBOARD_COMPONENT = COMPONENT_BY_SYSTEM[DEFAULT_SYSTEM.key];

const SYSTEM_BY_ROUTE = Object.fromEntries(
  REMOTE_DEFINITIONS.map((system) => [system.route, system]),
);

const SYSTEM_BY_KEY = Object.fromEntries(
  REMOTE_DEFINITIONS.map((system) => [system.key, system]),
);

function normalizePathname(pathname) {
  if (pathname.endsWith("/") && pathname !== "/") {
    return pathname.slice(0, -1);
  }
  return pathname;
}

function getSystemFromPath(pathname) {
  const sanitizedPath = normalizePathname(pathname);
  return SYSTEM_BY_ROUTE[sanitizedPath] || DEFAULT_SYSTEM;
}

function App() {
  const [active, setActive] = useState(
    () => getSystemFromPath(window.location.pathname).key,
  );

  useEffect(() => {
    function onPopState() {
      setActive(getSystemFromPath(window.location.pathname).key);
    }

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  function onSelectSystem(system) {
    if (normalizePathname(window.location.pathname) !== system.route) {
      window.history.pushState({}, "", system.route);
    }
    setActive(system.key);
  }

  const activeSystem = SYSTEM_BY_KEY[active] || DEFAULT_SYSTEM;
  const ActiveComponent =
    COMPONENT_BY_SYSTEM[activeSystem.key] || ONBOARD_COMPONENT;

  return (
    <main className="shell">
      <header className="project-header">
        <p className="project-pill">Projeto Microfrontends</p>
      </header>

      <header className="hero">
        <p className="kicker">Host Shell</p>
        <h1>Portal do cliente</h1>
        <p>
          O host centraliza os sistemas. Um MFE cadastra o onboard e outro
          renderiza as telas liberadas para o cliente. Agora tambem com o modulo
          financeiro.
        </p>

        <nav className="tabs">
          {REMOTE_DEFINITIONS.map((system) => (
            <button
              key={system.key}
              type="button"
              className={active === system.key ? "is-active" : ""}
              onClick={() => onSelectSystem(system)}
            >
              {system.label}
            </button>
          ))}
        </nav>
      </header>

      <section className="panel">
        <RemoteErrorBoundary>
          <Suspense fallback={<p>Carregando microfrontend...</p>}>
            <ActiveComponent />
          </Suspense>
        </RemoteErrorBoundary>
      </section>
    </main>
  );
}

export default App;
