import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SwRegister } from "../components/SwRegister";
import { Consentement } from "../components/Consentement";
import { useContenuVersion } from "../components/ContenuLoader";
import { OG_IMAGE, OG_IMAGE_ALT, SITE_NAME } from "../lib/seo";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page introuvable</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Cette page n'existe pas ou a été déplacée. Ta révision, elle, t'attend.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Link to="/classique" className="btn-primary">Faire un quiz</Link>
          <Link to="/" className="btn-ghost">Retour à l'accueil</Link>
          <Link to="/aide" className="text-sm text-primary underline">Signaler un lien cassé</Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Cette page n'a pas pu s'afficher
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Un problème est survenu. Réessaie, ou reviens à l'accueil.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Réessayer
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Accueil
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" },
      { name: "theme-color", content: "#047a32" },
      { title: "RéviseBF — Révision et quiz du collège au lycée, Burkina Faso" },
      { name: "description", content: "Plateforme de révision pour les élèves du Burkina Faso : quiz QCM et Vrai/Faux de la 6e à la Terminale, cours en ligne, sujets BEPC et Bac, duels entre amis." },
      { name: "author", content: "SAOUADOGO W E Epiphane" },
      // Google Search Console : variable VITE_GOOGLE_SITE_VERIFICATION dans Vercel (facultatif).
      ...(import.meta.env["VITE_GOOGLE_SITE_VERIFICATION"] ? [{ name: "google-site-verification", content: String(import.meta.env["VITE_GOOGLE_SITE_VERIFICATION"]) }] : []),
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:title", content: "RéviseBF — Révision et quiz du collège au lycée, Burkina Faso" },
      { property: "og:description", content: "Quiz QCM et Vrai/Faux de la 6e à la Terminale, cours en ligne et sujets BEPC et Bac pour les élèves du Burkina Faso." },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_FR" },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: OG_IMAGE_ALT },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      ...(import.meta.env["VITE_SUPABASE_URL"] ? [{ rel: "preconnect", href: String(import.meta.env["VITE_SUPABASE_URL"]), crossOrigin: "anonymous" as const }] : []),
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&display=swap" },
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/logo-v2-48.png", type: "image/png", sizes: "48x48" },
      { rel: "icon", href: "/logo-v2-192.png", type: "image/png", sizes: "192x192" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/logo-v2-apple-180.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
        {/* Garde l'événement d'installation de Chrome s'il arrive avant le chargement de l'appli. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__bip=e;});window.addEventListener('appinstalled',function(){window.__bip=null;});",
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  // Change quand le contenu de la base remplace le contenu intégré : les écrans se redessinent.
  const contenuVersion = useContenuVersion();

  return (
    <QueryClientProvider client={queryClient}>
      <SwRegister />
      <Consentement />
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet key={contenuVersion} />
    </QueryClientProvider>
  );
}
