import { useState } from "react";
import { Share2, Copy, Check, MessageCircle } from "lucide-react";

const TEXTE = "Révise tes cours avec RéviseBF : quiz, duels et progression ! 📚";

export function Partager({ titre = "Partager l'application", texte = "Envoie le lien de RéviseBF à tes amis pour réviser ensemble." }: { titre?: string; texte?: string }) {
  const [copie, setCopie] = useState(false);
  const lien = () => window.location.origin;
  const partager = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: "RéviseBF", text: TEXTE, url: lien() }); } catch { /* annulé */ }
    } else whatsapp();
  };
  const copier = async () => {
    await navigator.clipboard?.writeText(lien()).catch(() => {});
    setCopie(true); setTimeout(() => setCopie(false), 2000);
  };
  const whatsapp = () => { window.open(`https://wa.me/?text=${encodeURIComponent(`${TEXTE} ${lien()}`)}`, "_blank", "noopener"); };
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
