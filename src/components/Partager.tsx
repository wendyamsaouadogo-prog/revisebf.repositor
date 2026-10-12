import { useState } from "react";
import { Share2, Copy, Check, MessageCircle } from "lucide-react";
import { compterPartage } from "@/lib/partage";
import { useUser } from "@/lib/auth";

const TEXTE = "Révise tes cours avec RéviseBF : quiz, duels et progression ! 📚";

export function Partager({ titre = "Partager l'application", texte = "Envoie le lien de RéviseBF à tes amis pour réviser ensemble." }: { titre?: string; texte?: string }) {
  const { user } = useUser();
  const [copie, setCopie] = useState(false);
  const lien = () => window.location.origin;
  const compter = () => compterPartage(user?.id);
  const partager = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: "RéviseBF", text: TEXTE, url: lien() }); await compter(); } catch { /* annulé */ }
    } else whatsapp();
  };
  const copier = async () => {
    await navigator.clipboard?.writeText(lien()).catch(() => {});
    setCopie(true); setTimeout(() => setCopie(false), 2000);
  };
  /** On ne compte que si l'élève est vraiment parti dans WhatsApp (au moins 4 s) puis revenu. */
  const whatsapp = () => {
    let parti = 0;
    const vis = () => {
      if (document.visibilityState === "hidden") parti = Date.now();
      else if (parti) {
        document.removeEventListener("visibilitychange", vis);
        if (Date.now() - parti >= 4000) void compter();
        else window.alert("Le partage n'a pas été fait. Choisis un ami dans WhatsApp et envoie-lui le lien.");
      }
    };
    document.addEventListener("visibilitychange", vis);
    window.location.href = `https://wa.me/?text=${encodeURIComponent(`${TEXTE} ${lien()}`)}`;
  };
  return (
    <div className="card-soft space-y-3">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Share2 className="h-5 w-5 text-primary" /> {titre}</h2>
      <p className="text-sm text-muted-foreground">{texte}</p>
      <div className="grid gap-2 sm:grid-cols-3">
        <button onClick={partager} className="btn-primary"><Share2 className="h-4 w-4" /> Partager</button>
        <button onClick={whatsapp} className="btn-ghost"><MessageCircle className="h-4 w-4" /> WhatsApp</button>
        <button onClick={copier} className="btn-ghost">{copie ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copie ? "Lien copié" : "Copier le lien"}</button>
      </div>
    </div>
  );
}
