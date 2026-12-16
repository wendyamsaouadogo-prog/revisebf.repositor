import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Briefcase, MapPin, Search, Send, Store } from "lucide-react";
import { CLASSES } from "@/data/curriculum";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";
import { useAcces } from "@/lib/abonnement";
import { nomTypeService, TYPES_SERVICE, urlImageService, type Demande, type Prestataire, type TypeService } from "@/lib/services";
import { PorteSujets, Verrou } from "@/components/sujets/Porte";
import { IconeService, PastilleService } from "@/components/services/IconeService";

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
    <PorteSujets titre="Services éducatifs" icone={<Briefcase className="h-6 w-6 text-primary" />} chemin="/services" theme="services"
      intro="Trouve près de chez toi un professeur à domicile, une librairie ou un lieu de cours d'appui.">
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

/** Entrée vers l'espace des professionnels (tuteurs, libraires…), en bas de page. */
function LienPro() {
  return (
    <section className="card-soft flex items-center gap-4" aria-labelledby="entree-pro">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Store className="h-6 w-6" /></span>
      <div className="min-w-0 flex-1 space-y-1">
        <h2 id="entree-pro" className="font-display text-base font-extrabold leading-tight tracking-tight">Vous proposez un service ?</h2>
        <p className="text-xs leading-relaxed text-muted-foreground">Professeur, librairie, lieu de cours d'appui : présentez votre activité aux élèves.</p>
        <Link to="/services-pro" className="inline-flex items-center gap-1 pt-1 text-sm font-semibold text-primary">Accéder à l'espace professionnel <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </section>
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
    <div className="space-y-6">
      {ok && <p className="card-soft text-sm font-semibold text-primary">{ok}</p>}

      {/* Recherche */}
      <section className="card-soft space-y-3" aria-label="Rechercher un service">
        <div className="grid grid-cols-3 gap-2">
          {TYPES_SERVICE.map((t) => {
            const actif = type === t.id;
            return (
              <button key={t.id} type="button" aria-pressed={actif} onClick={() => setType(actif ? "" : t.id)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center text-xs font-semibold leading-tight transition ${actif ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"}`}>
                <IconeService type={t.id} className="h-5 w-5" />
                {t.pluriel}
              </button>
            );
          })}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input className="input !pl-10" aria-label="Ville ou quartier" placeholder="Ville ou quartier (ex. Ouagadougou, Tampouy)" value={ville} onChange={(e) => setVille(e.target.value)} />
        </div>
      </section>

      {/* Résultats */}
      <section className="space-y-3" aria-label="Résultats">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold tracking-tight">{type ? nomPluriel(type) : "Tous les services"}</h2>
          <span className="text-xs font-medium text-muted-foreground">{visibles.length} résultat{visibles.length > 1 ? "s" : ""}</span>
        </div>
        {visibles.length === 0 && <p className="card-soft text-sm text-muted-foreground">{liste.length === 0 ? "Les premiers professionnels arrivent bientôt." : "Aucun résultat pour ce choix."}</p>}
        {visibles.map((s) => (
          <article key={s.id} className="card-soft space-y-3 !p-4">
            {s.image && <img src={urlImageService(s.image)} alt={`Image de ${s.nom}`} loading="lazy" className="aspect-video w-full rounded-xl border border-border bg-muted object-cover" />}
            <div className="flex items-start gap-3">
              <PastilleService type={s.type} />
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-bold leading-snug">{s.nom}</h3>
                <p className="text-xs font-medium text-primary">{nomTypeService(s.type)}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" /> {[s.quartier, s.ville].filter(Boolean).join(", ")}</p>
              </div>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{s.description}</p>
            {(s.matieres || s.niveaux || s.tarif) && (
              <dl className="grid gap-2 rounded-xl bg-muted/60 p-3 text-xs">
                {s.matieres && <div className="flex gap-2"><dt className="w-16 shrink-0 font-semibold">{s.type === "librairie" ? "Propose" : "Matières"}</dt><dd className="text-muted-foreground">{s.matieres}</dd></div>}
                {s.niveaux && <div className="flex gap-2"><dt className="w-16 shrink-0 font-semibold">Niveaux</dt><dd className="text-muted-foreground">{s.niveaux}</dd></div>}
                {s.tarif && <div className="flex gap-2"><dt className="w-16 shrink-0 font-semibold">Tarif</dt><dd className="text-muted-foreground">{s.tarif}</dd></div>}
              </dl>
            )}
            {ouvert === s.id
              ? <FormDemande userId={userId} fiche={s} onFini={async () => { setOuvert(null); setOk("Demande envoyée ✅ L'équipe ReviseBF la transmet au professionnel et te recontacte."); await charger(); }} onAnnuler={() => setOuvert(null)} />
              : <button onClick={() => { setOuvert(s.id); setOk(""); }} className="btn-primary w-full"><Send className="h-4 w-4" /> Faire une demande</button>}
          </article>
        ))}
      </section>

      {mesDemandes.length > 0 && (
        <section className="space-y-3" aria-label="Mes demandes">
          <h2 className="font-display text-lg font-extrabold tracking-tight">Mes demandes</h2>
          {mesDemandes.map((d) => (
            <div key={d.id} className="card-soft flex items-center gap-3 !py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{d.prestataire_nom || "Professionnel"}</p>
                <p className="text-xs text-muted-foreground">Envoyée le {new Date(d.created_at).toLocaleDateString("fr-FR")}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${d.statut === "validee" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                {d.statut === "nouvelle" ? "Envoyée" : d.statut === "transmise" ? "Transmise" : d.statut === "validee" ? "Validée" : "Non retenue"}
              </span>
            </div>
          ))}
        </section>
      )}

      <LienPro />
    </div>
  );
}

const nomPluriel = (t: TypeService) => TYPES_SERVICE.find((x) => x.id === t)?.pluriel ?? "Services";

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
