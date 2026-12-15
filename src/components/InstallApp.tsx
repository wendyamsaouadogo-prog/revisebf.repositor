import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { invitationRepoussee, repousserInvitation, useInstall } from "@/lib/install";

/** Étapes à suivre quand le navigateur ne propose pas l'installation en un clic. */
function Etapes({ isIOS }: { isIOS: boolean }) {
  return isIOS ? (
    <ol className="list-decimal space-y-1.5 pl-5 text-sm">
      <li>Ouvre ce lien dans <b>Safari</b>.</li>
      <li>Touche le bouton <b>Partager</b> (carré avec une flèche).</li>
      <li>Choisis <b>« Sur l'écran d'accueil »</b>.</li>
    </ol>
  ) : (
    <ol className="list-decimal space-y-1.5 pl-5 text-sm">
      <li>Ouvre ce lien dans <b>Google Chrome</b>.</li>
      <li>Touche le menu <b>⋮</b> en haut à droite.</li>
      <li>Choisis <b>« Installer l'application »</b> ou <b>« Ajouter à l'écran d'accueil »</b>.</li>
    </ol>
  );
}

/** Carte « Installer l'application » (Paramètres et menu). */
export function InstallCard() {
  const { pret, installee, peutInstaller, installer, isIOS } = useInstall();
  if (!pret) return null;
  return (
    <div className="card-soft space-y-3">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Smartphone className="h-5 w-5 text-primary" /> Installer l'application</h2>
      {installee ? (
        <p className="text-sm text-muted-foreground">✅ RéviseBF est installée sur ton téléphone. Ouvre-la depuis ton écran d'accueil.</p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">Installe RéviseBF sur ton écran d'accueil pour l'ouvrir en un clic, comme une vraie application, même avec une connexion lente.</p>
          {peutInstaller
            ? <button onClick={() => void installer()} className="btn-primary w-full"><Download className="h-4 w-4" /> Installer maintenant</button>
            : <div className="rounded-xl border border-border bg-background p-3"><p className="mb-2 text-sm font-semibold">Comment faire :</p><Etapes isIOS={isIOS} /></div>}
        </>
      )}
    </div>
  );
}

/** Bandeau d'invitation sur l'accueil : discret, fermable, revient au bout de 3 jours. */
export function InstallInvite() {
  const { pret, installee, peutInstaller, installer, isIOS } = useInstall();
  const [cache, setCache] = useState(true);
  const [etapes, setEtapes] = useState(false);
  useEffect(() => { setCache(invitationRepoussee()); }, []);
  if (!pret || installee || cache) return null;
  const plusTard = () => { repousserInvitation(); setCache(true); };
  const oui = async () => {
    if (peutInstaller) { await installer(); plusTard(); }
    else setEtapes((v) => !v);
  };
  return (
    <div className="mb-4 rounded-2xl border border-primary/30 bg-primary/10 p-4 animate-in fade-in">
      <div className="flex items-start gap-3">
        <img src="/logo-v2-192.png" alt="" width={44} height={44} className="rounded-xl shadow" />
        <div className="min-w-0 flex-1">
          <p className="font-display font-bold">Installe RéviseBF sur ton téléphone</p>
          <p className="text-sm text-muted-foreground">Accède à l'application en un clic depuis ton écran d'accueil.</p>
        </div>
        <button aria-label="Plus tard" onClick={plusTard} className="rounded-lg p-1 hover:bg-background/60"><X className="h-4 w-4" /></button>
      </div>
      {etapes && <div className="mt-3 rounded-xl bg-background p-3"><Etapes isIOS={isIOS} /></div>}
      <div className="mt-3 flex gap-2">
        <button onClick={() => void oui()} className="btn-primary flex-1"><Download className="h-4 w-4" /> Installer</button>
        <button onClick={plusTard} className="btn-ghost">Plus tard</button>
      </div>
    </div>
  );
}
