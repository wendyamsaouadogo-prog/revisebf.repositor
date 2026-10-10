import { useEffect, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";

// Pages that must open in the browser (email links).
const OPEN_PATHS = ["/confirmation", "/reset-password", "/mot-de-passe-oublie", "/admin-access"];

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

function isAppMode() {
  if (window.matchMedia("(display-mode: standalone)").matches) return true;
  if ((navigator as unknown as { standalone?: boolean }).standalone) return true;
  if (window.self !== window.top) return true; // editor preview
  const h = window.location.hostname;
  if (h === "localhost" || h.startsWith("id-preview--") || h.startsWith("preview--")) return true;
  if (h.endsWith("lovableproject.com") || h.endsWith("lovableproject-dev.com")) return true;
  return false;
}

export function InstallGate({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [state, setState] = useState<"loading" | "app" | "install">("loading");
  const [prompt, setPrompt] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const isIOS = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    setState(isAppMode() ? "app" : "install");
    // Bloque F5 / Ctrl+R et demande confirmation avant de recharger la page.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F5" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r")) e.preventDefault();
    };
    const onUnload = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onUnload);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BIPEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, []);

  if (OPEN_PATHS.some((p) => pathname.startsWith(p)) || state === "app") return <>{children}</>;
  if (state === "loading") return <div className="min-h-screen bg-background" />;

  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setPrompt(null);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-10 text-center">
      <img src="/icon-192.png" alt="RéviseBF" width={112} height={112} className="rounded-3xl shadow-lg" />
      <h1 className="mt-6 text-3xl font-bold text-foreground">RéviseBF</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        Quiz de révision de la 6e à la Terminale. Installe l'application sur ton téléphone pour jouer et défier tes amis.
      </p>

      {installed ? (
        <div className="mt-8 max-w-sm rounded-2xl border border-border bg-card p-5 text-card-foreground">
          <p className="font-semibold">✅ Application installée !</p>
          <p className="mt-1 text-sm text-muted-foreground">Ouvre RéviseBF depuis l'écran d'accueil de ton téléphone.</p>
        </div>
      ) : prompt ? (
        <button
          onClick={install}
          className="mt-8 w-full max-w-sm rounded-2xl bg-primary px-6 py-4 text-lg font-semibold text-primary-foreground shadow-md active:scale-95"
        >
          📲 Installer l'application
        </button>
      ) : (
        <div className="mt-8 w-full max-w-sm rounded-2xl border border-border bg-card p-5 text-left text-sm text-card-foreground">
          <p className="mb-3 font-semibold">Pour installer l'application :</p>
          {isIOS ? (
            <ol className="list-decimal space-y-2 pl-5">
              <li>Ouvre ce lien dans <b>Safari</b>.</li>
              <li>Touche le bouton <b>Partager</b> (carré avec une flèche).</li>
              <li>Choisis <b>« Sur l'écran d'accueil »</b>.</li>
            </ol>
          ) : (
            <ol className="list-decimal space-y-2 pl-5">
              <li>Ouvre ce lien dans <b>Google Chrome</b>.</li>
              <li>Touche le menu <b>⋮</b> en haut à droite.</li>
              <li>Choisis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.</li>
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
