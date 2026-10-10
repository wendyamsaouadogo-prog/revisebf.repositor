// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { Plugin } from "vite";

/** Écrit /precache-manifest.json : la liste des fichiers de l'appli que le service worker télécharge pour le mode hors ligne. */
function precacheManifest(): Plugin {
  return {
    name: "revisebf-precache-manifest",
    apply: "build",
    generateBundle(_options, bundle) {
      if (this.environment?.name !== "client") return;
      const fichiers = Object.keys(bundle)
        .filter((f) => /\.(js|css|jpg|jpeg|png|webp|svg|woff2?)$/i.test(f))
        .map((f) => "/" + f);
      this.emitFile({ type: "asset", fileName: "precache-manifest.json", source: JSON.stringify(fichiers) });
    },
  };
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    plugins: [precacheManifest()],
  },
});
