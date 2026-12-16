import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Briefcase, MapPin, Send } from "lucide-react";
import { CLASSES } from "@/data/curriculum";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";
import { useAcces } from "@/lib/abonnement";
import { emojiTypeService, nomTypeService, STATUT_DEMANDE, TYPES_SERVICE, type Demande, type Prestataire, type TypeService } from "@/lib/services";
import { PorteSujets, Verrou } from "@/components/sujets/Porte";

export const Route = createFileRoute("/services")({
  head: () => ({ meta: [
    { title: "Services éducatifs — RéviseBF" },
    { name: "description", content: "Trouve un professeur à domicile, une librairie ou un lieu de cours d'appui près de chez toi." },
    NOINDEX,
  ] }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <PorteSujets titre="Services éducatifs" icone={<Briefcase className="h-6 w-6 text-primary" />} chemin="/services" theme="premium"
      intro="Professeurs à domicile, librairies, lieux de cours d'appui : trouve ce qu'il te faut, l'équipe ReviseBF te met en relation.">
      {(user) => <Services userId={user.id} />}
    </PorteSujets>
  );
}

function Services({ userId }: { userId: string }) {
  const etat = useAcces(userId);
  if (etat.chargement) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (etat.erreur) return <p className="card-soft text-sm text-destructive">{etat.erreur} — vérifie que supabase-sujets-v1.sql a bien été exécuté.</p>;
  if (!etat.acces) return (
    <div className="space-y-4">
      <Verrou retour="/services" titre="Les services éducatifs sont réservés aux abonnés" texte="Abonne-toi à RéviseBF Premium pour trouver un professeur à domicile, une librairie ou un lieu de cours d'appui, et faire une demande." />
      <LienPro />
    </div>
  );
  return <Catalogue userId={userId} />;
}

function LienPro() {
  return (
    <div className="card-soft space-y-2 text-center">
      <p className="text-sm font-semibold">Tu es professeur, libraire ou tu tiens un lieu de cours d'appui ?</p>
      <Link to="/services-pro" className="btn-ghost w-full">Accéder au Premium professionnel</Link>
    </div>
  );
}

function Catalogue({ userId }: { userId: string }) {
  const [liste, setListe] = useState<Prestataire[] | null>(null);
  const [mesDemandes, setMesDemandes] = useState<Demande[]>([]);
  const [erreur, setErreur] = useState("");
  const [type, setType] = useState<"" | TypeService>("");
  const [ville, setVille] = useState("");
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [ok, setOk] = useState("");

  const charger = useCallback(async () => {
    try {
      setErreur("");
      const [p, d] = await Promise.all([
        db.from("services_prestataires").select("*").eq("publie", true).order("created_at", { ascending: false }),
        db.from("services_demandes").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(30),
      ]);
      if (p.error) throw p.error;
      if (d.error) throw d.error;
      setListe((p.data ?? []) as Prestataire[]);
      setMesDemandes((d.data ?? []) as Demande[]);
    } catch (e) { setErreur(msg(e)); }
  }, [userId]);
  useEffect(() => { void charger(); }, [charger]);

  if (erreur) return <p className="card-soft text-sm text-destructive">Impossible de charger les services : {erreur}<br />Vérifie ta connexion et réessaie.</p>;
  if (!liste) return <p className="text-sm text-muted-foreground">Chargement…</p>;

  const v = ville.trim().toLowerCase();
  const visibles = liste.filter((s) => (!type || s.type === type) && (!v || `${s.ville} ${s.quartier}`.toLowerCase().includes(v)));
  return (
    <div className="space-y-4">
      {ok && <p className="card-soft text-sm font-semibold text-primary">{ok}</p>}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setType("")} className={`pill !px-3 !py-1.5 text-xs ${!type ? "pill-on" : ""}`}>Tous</button>
        {TYPES_SERVICE.map((t) => <button key={t.id} onClick={() => setType(t.id)} className={`pill !px-3 !py-1.5 text-xs ${type === t.id ? "pill-on" : ""}`}>{t.emoji} {t.pluriel}</button>)}
      </div>
      <input className="input" aria-label="Ville ou quartier" placeholder="Ville ou quartier (ex. Ouagadougou, Tampouy)" value={ville} onChange={(e) => setVille(e.target.value)} />

      {visibles.length === 0 && <p className="card-soft text-sm text-muted-foreground">{liste.length === 0 ? "Les premiers professionnels arrivent bientôt." : "Aucun résultat pour ce choix."}</p>}
      <div className="space-y-3">
        {visibles.map((s) => (
          <div key={s.id} className="feature-card space-y-2">
            <div className="flex items-start gap-3">
              <span className="text-2xl" aria-hidden>{emojiTypeService(s.type)}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{s.nom}</p>
                <p className="text-xs text-muted-foreground">{nomTypeService(s.type)}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" /> {[s.quartier, s.ville].filter(Boolean).join(", ")}</p>
              </div>
            </div>
            <p className="whitespace-pre-wrap text-sm">{s.description}</p>
            {(s.matieres || s.niveaux || s.tarif) && (
              <ul className="space-y-0.5 text-xs text-muted-foreground">
                {s.matieres && <li><b className="text-foreground">{s.type === "librairie" ? "Propose" : "Matières"} :</b> {s.matieres}</li>}
                {s.niveaux && <li><b className="text-foreground">Niveaux :</b> {s.niveaux}</li>}
                {s.tarif && <li><b className="text-foreground">Tarif :</b> {s.tarif}</li>}
              </ul>
            )}
            {ouvert === s.id
              ? <FormDemande userId={userId} fiche={s} onFini={async () => { setOuvert(null); setOk("Demande envoyée ✅ L'équipe ReviseBF la transmet au professionnel et te recontacte."); await charger(); }} onAnnuler={() => setOuvert(null)} />
              : <button onClick={() => { setOuvert(s.id); setOk(""); }} className="btn-primary w-full"><Send className="h-4 w-4" /> Faire une demande</button>}
          </div>
        ))}
      </div>

      {mesDemandes.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-display text-lg font-bold">Mes demandes</h2>
          {mesDemandes.map((d) => (
            <div key={d.id} className="card-soft flex items-center gap-3 !py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{d.prestataire_nom || "Professionnel"}</p>
                <p className="text-xs text-muted-foreground">Envoyée le {new Date(d.created_at).toLocaleDateString("fr-FR")}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${d.statut === "validee" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                {d.statut === "nouvelle" ? "Envoyée" : d.statut === "transmise" ? "Transmise au professionnel" : d.statut === "validee" ? "Validée" : "Non retenue"}
              </span>
            </div>
          ))}
        </div>
      )}
      <LienPro />
    </div>
  );
}

function FormDemande({ userId, fiche, onFini, onAnnuler }: { userId: string; fiche: Prestataire; onFini: () => void | Promise<void>; onAnnuler: () => void }) {
  const [nom, setNom] = useState(""); const [tel, setTel] = useState(""); const [classe, setClasse] = useState(""); const [message, setMessage] = useState("");
  const [err, setErr] = useState(""); const [occupe, setOccupe] = useState(false);
  const envoyer = async () => {
    setErr("");
    if (nom.trim().length < 2) return setErr("Écris ton nom.");
    if (tel.replace(/\D/g, "").length < 8) return setErr("Écris un numéro de téléphone valide pour qu'on puisse te joindre.");
    setOccupe(true);
    const { error } = await db.from("services_demandes").insert({
      user_id: userId, prestataire_id: fiche.id, prestataire_nom: fiche.nom, nom_eleve: nom.trim().slice(0, 80),
      telephone: tel.trim().slice(0, 30), classe, message: message.trim().slice(0, 500),
    });
    setOccupe(false);
    if (error) return setErr(msg(error));
    await onFini();
  };
  return (
    <div className="space-y-2 rounded-2xl border border-border bg-background p-3">
      <p className="text-sm font-semibold">Ta demande pour « {fiche.nom} »</p>
      <input className="input" placeholder="Ton nom" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={80} />
      <input className="input" inputMode="tel" placeholder="Ton numéro de téléphone" value={tel} onChange={(e) => setTel(e.target.value)} maxLength={30} />
      <select className="input" aria-label="Ma classe" value={classe} onChange={(e) => setClasse(e.target.value)}>
        <option value="">Ma classe (facultatif)</option>
        {CLASSES.map((c) => <option key={c.id} value={c.nom}>{c.nom}</option>)}
      </select>
      <textarea className="input min-h-20" placeholder="Ton besoin : matière, horaires, quartier… (facultatif)" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} />
      {err && <p className="text-sm text-destructive">{err}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onAnnuler} className="btn-ghost flex-1">Annuler</button>
        <button type="button" onClick={() => void envoyer()} disabled={occupe} className="btn-primary flex-1">{occupe ? "Envoi…" : "Envoyer"}</button>
      </div>
      <p className="text-[11px] leading-relaxed text-muted-foreground">Ta demande est envoyée à l'équipe ReviseBF, qui la transmet au professionnel.</p>
    </div>
  );
}
