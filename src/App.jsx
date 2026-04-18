import { Component, Suspense, lazy, useState } from "react";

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
      const onboardUrl =
        import.meta.env.VITE_REMOTE_ONBOARD_URL ||
        "http://localhost:5171/assets/remoteEntry.js";
      const acessoUrl =
        import.meta.env.VITE_REMOTE_ACESSO_URL ||
        "http://localhost:5172/assets/remoteEntry.js";

      return (
        <div>
          <p>Falha ao carregar microfrontend remoto.</p>
          <p>Verifique se estas URLs respondem 200 com JavaScript:</p>
          <ul>
            <li>{onboardUrl}</li>
            <li>{acessoUrl}</li>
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

const OnboardApp = lazy(() =>
  retryRemoteImport(() => import("mfeOnboard/App")),
);
const AcessoApp = lazy(() => retryRemoteImport(() => import("mfeAcesso/App")));

function App() {
  const [active, setActive] = useState("onboard");

  const isOnboard = active === "onboard";

  return (
    <main className="shell">
      <header className="hero">
        <p className="kicker">React + Microfrontends</p>
        <h1>Portal do cliente</h1>
        <p>
          O host centraliza os sistemas. Um MFE cadastra o onboard e outro
          renderiza as telas liberadas para o cliente.
        </p>

        <nav className="tabs">
          <button
            type="button"
            className={isOnboard ? "is-active" : ""}
            onClick={() => setActive("onboard")}
          >
            Sistema de onboard
          </button>
          <button
            type="button"
            className={!isOnboard ? "is-active" : ""}
            onClick={() => setActive("acesso")}
          >
            Sistema de acesso
          </button>
        </nav>
      </header>

      <section className="panel">
        <RemoteErrorBoundary>
          <Suspense fallback={<p>Carregando microfrontend...</p>}>
            {isOnboard ? <OnboardApp /> : <AcessoApp />}
          </Suspense>
        </RemoteErrorBoundary>
      </section>
    </main>
  );
}

export default App;
