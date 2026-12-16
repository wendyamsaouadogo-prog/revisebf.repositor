import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, BadgeCheck, Clock, Crown, Eye, Lock, Megaphone, Pencil, Plus, Store, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";
import { nomTypeService, urlImageService, useAccesPro, type Prestataire } from "@/lib/services";
import { PorteSujets } from "@/components/sujets/Porte";
import { PastilleService } from "@/components/services/IconeService";
import { FormFiche } from "@/components/services/FormFiche";

export const Route = createFileRoute("/services-pro")({
  head: () => ({ meta: [
    { title: "Espace professionnel — RéviseBF" },
    { name: "description", content: "Professeurs, librairies et lieux de cours d'appui : présentez votre activité aux élèves de RéviseBF." },
    NOINDEX,
  ] }),
  component: ServicesProPage,
});

function ServicesProPage() {
  return (
    <PorteSujets titre="Espace professionnel" icone={<Store className="h-6 w-6 text-primary" />} chemin="/services-pro" theme="services"
      intro="Professeurs, librairies, lieux de cours d'appui : présentez votre activité aux élèves de RéviseBF.">
      {(user) => <EspacePro userId={user.id} />}
    </PorteSujets>
  );
}

type Fiche = { fiche: Prestataire; telephone: string };

function EspacePro({ userId }: { userId: string }) {
  const etat = useAccesPro(userId);
  const [fiches, setFiches] = useState<Fiche[] | null>(null);
  const [vue, setVue] = useState<{ n: "liste" } | { n: "form"; existant?: Fiche }>({ n: "liste" });
  const [erreur, setErreur] = useState("");

  const charger = useCallback(async () => {
    try {
      setErreur("");
      const { data, error } = await db.from("services_prestataires").select("*").eq("user_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      const l = (data ?? []) as Prestataire[];
      const tels = new Map<string, string>();
      if (l.length) {
        const { data: c } = await db.from("services_contacts").select("prestataire_id, telephone").in("prestataire_id", l.map((x) => x.id));
        for (const r of (c ?? []) as { prestataire_id: string; telephone: string }[]) tels.set(r.prestataire_id, r.telephone);
      }
      setFiches(l.map((fiche) => ({ fiche, telephone: tels.get(fiche.id) ?? "" })));
    } catch (e) { setErreur(msg(e)); }
  }, [userId]);
  useEffect(() => { void charger(); }, [charger]);

  const supprimer = async (f: Fiche) => {
    if (!window.confirm(`Supprimer la fiche « ${f.fiche.nom} » ?`)) return;
    const { error } = await db.from("services_prestataires").delete().eq("id", f.fiche.id);
    if (error) return window.alert(msg(error));
    await charger();
  };

  if (etat.chargement) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (etat.erreur) return <p className="card-soft text-sm text-destructive">{etat.erreur} — vérifie que supabase-services-v1.sql a bien été exécuté.</p>;

  if (vue.n === "form") return (
    <div className="space-y-3">
      <button onClick={() => setVue({ n: "liste" })} className="pill flex items-center gap-1.5 !px-3 text-xs"><ArrowLeft className="h-4 w-4" /> Retour</button>
      <FormFiche userId={userId} existant={vue.existant} onFini={async () => { await charger(); setVue({ n: "liste" }); }} onAnnuler={() => setVue({ n: "liste" })} />
    </div>
  );

  const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—");

  /* Accès bloqué : le professionnel doit d'abord activer son Premium professionnel (page Premium). */
  if (!etat.acces) return (
    <div className="space-y-5">
      <section className="card-soft space-y-5 !p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-muted text-foreground"><Lock className="h-6 w-6" /></span>
          <div>
            <h2 className="font-display text-lg font-extrabold leading-tight tracking-tight">Espace réservé aux professionnels</h2>
            <p className="text-xs text-muted-foreground">Activez votre accès pour présenter vos services.</p>
          </div>
        </div>
        <ul className="space-y-3 text-sm">
          {[
            [Megaphone, "Présentez votre activité", "Créez la fiche de votre service : matières, niveaux, tarifs, quartier."],
            [Eye, "Soyez visible des élèves", "Votre fiche apparaît dans la recherche de services, une fois relue par l'équipe."],
            [BadgeCheck, "Recevez des demandes", "L'équipe RéviseBF vous transmet les demandes des élèves intéressés."],
          ].map(([Icone, titre, texte]) => {
            const I = Icone as typeof Megaphone;
            return (
              <li key={titre as string} className="flex gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><I className="h-5 w-5" /></span>
                <span><b className="block font-semibold">{titre as string}</b><span className="text-xs leading-relaxed text-muted-foreground">{texte as string}</span></span>
              </li>
            );
          })}
        </ul>
        {etat.enAttente ? (
          <div className="rounded-xl border border-border bg-muted/60 p-3 text-sm">
            <p className="flex items-center gap-2 font-semibold"><Clock className="h-4 w-4" /> Paiement en cours de vérification</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Envoyé le {date(etat.enAttente.created_at)}. Votre espace s'ouvre dès que l'équipe RéviseBF a validé le paiement.</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs leading-relaxed text-muted-foreground">Pour ouvrir cet espace, activez votre <b className="text-foreground">Premium professionnel</b> depuis la page Premium.</p>
            <Link to="/abonnement" search={{ retour: "/services-pro" }} hash="pro" className="btn-primary w-full"><Crown className="h-4 w-4" /> Activer mon accès professionnel</Link>
          </div>
        )}
      </section>
      <Link to="/services" className="btn-ghost w-full">Voir l'espace des élèves</Link>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm">
        <BadgeCheck className="h-5 w-5 shrink-0 text-primary" />
        <p className="min-w-0 flex-1"><b>Accès professionnel actif</b>{etat.actif?.fin ? <span className="text-muted-foreground"> · jusqu'au {date(etat.actif.fin)}</span> : null}</p>
        <Link to="/abonnement" search={{ retour: "/services-pro" }} hash="pro" className="shrink-0 text-xs font-semibold text-primary underline">Gérer</Link>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-extrabold tracking-tight">Mes fiches de présentation</h2>
        {erreur && <p className="card-soft text-sm text-destructive">{erreur}</p>}
        {!fiches && !erreur && <p className="text-sm text-muted-foreground">Chargement…</p>}
        {fiches?.length === 0 && <p className="card-soft text-sm text-muted-foreground">Vous n'avez pas encore de fiche. Créez-la : l'équipe RéviseBF la relit puis la publie.</p>}
        {fiches?.map((f) => (
          <article key={f.fiche.id} className="card-soft space-y-3 !p-4">
            {f.fiche.image && <img src={urlImageService(f.fiche.image)} alt={`Image de ${f.fiche.nom}`} loading="lazy" className="aspect-video w-full rounded-xl border border-border bg-muted object-cover" />}
            <div className="flex items-start gap-3">
              <PastilleService type={f.fiche.type} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{f.fiche.nom}</p>
                <p className="text-xs text-muted-foreground">{nomTypeService(f.fiche.type)} · {[f.fiche.quartier, f.fiche.ville].filter(Boolean).join(", ")}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${f.fiche.publie ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{f.fiche.publie ? "Publiée" : "À valider"}</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setVue({ n: "form", existant: f })} className="btn-ghost flex-1 !py-2 text-xs"><Pencil className="h-4 w-4" /> Modifier</button>
              <button onClick={() => void supprimer(f)} className="btn-ghost flex-1 !py-2 text-xs text-destructive"><Trash2 className="h-4 w-4" /> Supprimer</button>
            </div>
          </article>
        ))}
        <button onClick={() => setVue({ n: "form" })} className="btn-primary w-full"><Plus className="h-4 w-4" /> Nouvelle fiche</button>
      </section>

      <Link to="/services" className="btn-ghost w-full">Voir l'espace des élèves</Link>
    </div>
  );
}
