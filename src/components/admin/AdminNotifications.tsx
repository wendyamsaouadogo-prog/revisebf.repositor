import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Bell, CheckCircle2, Send } from "lucide-react";
import { db } from "@/lib/db";
import { compter, msg } from "@/lib/admin";
import { configurationComplete } from "@/lib/push";
import { diffuserNotification, etatNotificationsServeur } from "@/lib/push.functions";
import { MAX_MESSAGE, MAX_TITRE, validerAnnonce, type Cible } from "@/lib/notif-validation";

const PAGES: [string, string][] = [
  ["/classique", "Quiz"], ["/cours", "Cours en ligne"], ["/", "Accueil"], ["/classes", "Réviser par classe"],
  ["/progression", "Ma progression"], ["/duel", "Duel"], ["/auth", "Créer un compte"],
];
const CIBLES: { id: Exclude<Cible, "moi">; label: string }[] = [
  { id: "tous", label: "Tout le monde" }, { id: "inscrits", label: "Inscrits (avec compte)" }, { id: "visiteurs", label: "Visiteurs sans compte" },
];
type Compteurs = { total: number; inscrits: number; visiteurs: number };
type Serveur = { configure: boolean; projet: string | null; probleme: string | null };
type Histo = { id: string; titre: string; cible: string; envoyes: number; created_at: string };

const Ligne = ({ ok, texte, detail }: { ok: boolean; texte: string; detail?: string | undefined }) => (
  <div className="flex items-start gap-2 text-sm">
    {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />}
    <div><p>{texte}</p>{detail && <p className="text-xs text-muted-foreground">{detail}</p>}</div>
  </div>
);

export function AdminNotifications() {
  const [serveur, setServeur] = useState<Serveur | null>(null);
  const [erreurServeur, setErreurServeur] = useState("");
  const [cpt, setCpt] = useState<Compteurs | null>(null);
  const [erreurBase, setErreurBase] = useState("");
  const [histo, setHisto] = useState<Histo[]>([]);

  const [titre, setTitre] = useState(""); const [message, setMessage] = useState("");
  const [lien, setLien] = useState("/classique"); const [lienLibre, setLienLibre] = useState("");
  const [cible, setCible] = useState<Exclude<Cible, "moi">>("tous");
  const [occupe, setOccupe] = useState(false); const [resultat, setResultat] = useState(""); const [err, setErr] = useState("");

  const charger = useCallback(async () => {
    try {
      const [total, inscrits, visiteurs] = await Promise.all([
        compter("push_tokens", (q) => q.eq("actif", true)),
        compter("push_tokens", (q) => q.eq("actif", true).not("user_id", "is", null)),
        compter("push_tokens", (q) => q.eq("actif", true).is("user_id", null)),
      ]);
      setCpt({ total, inscrits, visiteurs }); setErreurBase("");
      const { data } = await db.from("notifications_log").select("id, titre, cible, envoyes, created_at").order("created_at", { ascending: false }).limit(10);
      setHisto((data ?? []) as Histo[]);
    } catch (e) { setErreurBase(msg(e)); }
  }, []);

  useEffect(() => {
    void charger();
    etatNotificationsServeur().then(setServeur).catch((e) => setErreurServeur(msg(e)));
  }, [charger]);

  const lienFinal = lien === "autre" ? lienLibre.trim() : lien;
  const nbCible = cpt ? (cible === "tous" ? cpt.total : cible === "inscrits" ? cpt.inscrits : cpt.visiteurs) : 0;

  const envoyer = async (c: Cible) => {
    setErr(""); setResultat("");
    let annonce;
    try { annonce = validerAnnonce({ titre, message, lien: lienFinal, cible: c }); } catch (e) { return setErr(msg(e)); }
    if (c !== "moi" && !window.confirm(`Envoyer « ${annonce.titre} » à ${nbCible} téléphone${nbCible > 1 ? "s" : ""} ?`)) return;
    setOccupe(true);
    try {
      const r = await diffuserNotification({ data: annonce });
      setResultat(`✅ Envoyé à ${r.envoyes} téléphone${r.envoyes > 1 ? "s" : ""} sur ${r.total}.` +
        (r.echecs ? ` ${r.echecs} échec${r.echecs > 1 ? "s" : ""}${r.supprimes ? ` (dont ${r.supprimes} téléphone${r.supprimes > 1 ? "s" : ""} qui n'existe${r.supprimes > 1 ? "nt" : ""} plus, retiré${r.supprimes > 1 ? "s" : ""})` : ""}.` : "") +
        (r.restants ? ` ⚠️ ${r.restants} non traités (délai du serveur dépassé) : renvoie l'annonce plus tard.` : "") +
        (r.erreur && !r.envoyes ? ` Détail : ${r.erreur}` : ""));
      await charger();
    } catch (e) { setErr(msg(e)); } finally { setOccupe(false); }
  };

  return (
    <div className="space-y-4">
      <section className="card-soft space-y-2">
        <h2 className="font-display text-base font-bold">État du système</h2>
        <Ligne ok={configurationComplete()} texte="Réglages Firebase dans l'application"
          detail={configurationComplete() ? undefined : "Variables VITE_FIREBASE_* manquantes sur Vercel (voir le guide), puis redéployer."} />
        {serveur && <Ligne ok={serveur.configure} texte="Serveur prêt à envoyer"
          detail={serveur.configure ? `Projet Firebase : ${serveur.projet}` : (serveur.probleme ?? "Variable FIREBASE_SERVICE_ACCOUNT manquante sur Vercel (voir le guide), puis redéployer.")} />}
        {erreurServeur && <Ligne ok={false} texte="Serveur injoignable" detail={erreurServeur} />}
        {cpt && <Ligne ok={cpt.total > 0} texte={`${cpt.total} téléphone${cpt.total > 1 ? "s" : ""} inscrit${cpt.total > 1 ? "s" : ""} aux notifications`}
          detail={`${cpt.inscrits} avec compte · ${cpt.visiteurs} visiteurs sans compte${cpt.total === 0 ? ". Active-les sur ton téléphone (Paramètres) pour tester." : ""}`} />}
        {erreurBase && <Ligne ok={false} texte="Base de données" detail={`${erreurBase} — exécute supabase-notifications-v1.sql.`} />}
      </section>

      <section className="card-soft space-y-3">
        <h2 className="flex items-center gap-2 font-display text-base font-bold"><Bell className="h-4 w-4" /> Nouvelle annonce</h2>
        <div>
          <input className="input" placeholder="Titre" maxLength={MAX_TITRE} value={titre} onChange={(e) => setTitre(e.target.value)} />
          <p className="mt-1 text-right text-[11px] text-muted-foreground">{titre.length}/{MAX_TITRE}</p>
        </div>
        <div>
          <textarea className="input min-h-20" placeholder="Message" maxLength={MAX_MESSAGE} value={message} onChange={(e) => setMessage(e.target.value)} />
          <p className="mt-1 text-right text-[11px] text-muted-foreground">{message.length}/{MAX_MESSAGE}</p>
        </div>
        <label className="block text-xs font-semibold">Page ouverte quand on touche la notification
          <select className="input mt-1" value={lien} onChange={(e) => setLien(e.target.value)}>
            {PAGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            <option value="autre">Autre page…</option>
          </select>
        </label>
        {lien === "autre" && <input className="input" placeholder="/cours?classe=3e" value={lienLibre} onChange={(e) => setLienLibre(e.target.value)} />}
        <label className="block text-xs font-semibold">Envoyer à
          <select className="input mt-1" value={cible} onChange={(e) => setCible(e.target.value as Exclude<Cible, "moi">)}>
            {CIBLES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        {(titre || message) && (
          <div className="rounded-xl border border-border bg-muted/50 p-3">
            <p className="mb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Aperçu</p>
            <p className="text-sm font-bold">{titre || "Titre"}</p>
            <p className="text-sm text-muted-foreground">{message || "Message"}</p>
          </div>
        )}
        {err && <p className="text-sm text-destructive">{err}</p>}
        {resultat && <p className="text-sm text-primary">{resultat}</p>}
        <div className="flex gap-2">
          <button onClick={() => void envoyer("moi")} disabled={occupe} className="btn-ghost flex-1 !px-2 text-xs">Test sur mon téléphone</button>
          <button onClick={() => void envoyer(cible)} disabled={occupe} className="btn-primary flex-1"><Send className="h-4 w-4" /> {occupe ? "Envoi…" : `Envoyer (${nbCible})`}</button>
        </div>
        <p className="text-xs text-muted-foreground">Le son et la vibration sont ceux de la notification de ton téléphone : une application web ne peut pas imposer son propre son.</p>
      </section>

      <section>
        <h2 className="mb-2 font-display text-base font-bold">Dernières annonces</h2>
        <div className="card-soft divide-y divide-border !p-0">
          {histo.length === 0 && <p className="p-4 text-sm text-muted-foreground">Aucune annonce envoyée.</p>}
          {histo.map((h) => (
            <div key={h.id} className="px-4 py-2.5 text-sm">
              <p className="font-medium">{h.titre}</p>
              <p className="text-xs text-muted-foreground">{new Date(h.created_at).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} · {h.cible} · {h.envoyes} envoyé{h.envoyes > 1 ? "s" : ""}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
