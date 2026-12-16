import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Briefcase, Pencil, Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";
import { emojiTypeService, nomTypeService, useAccesPro, type Prestataire } from "@/lib/services";
import { PorteSujets } from "@/components/sujets/Porte";
import { BlocAbonnementPro } from "@/components/services/BlocAbonnementPro";
import { FormFiche } from "@/components/services/FormFiche";

export const Route = createFileRoute("/services-pro")({
  head: () => ({ meta: [
    { title: "Premium professionnel — RéviseBF" },
    { name: "description", content: "Professeurs, librairies et lieux de cours d'appui : présentez-vous aux élèves de RéviseBF." },
    NOINDEX,
  ] }),
  component: ServicesProPage,
});

function ServicesProPage() {
  return (
    <PorteSujets titre="Premium professionnel" icone={<Briefcase className="h-6 w-6 text-primary" />} chemin="/services-pro" theme="premium"
      intro="Professeurs à domicile, librairies, lieux de cours d'appui : présentez votre activité aux élèves.">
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

  return (
    <div className="space-y-5">
      {etat.acces && (
        <div className="space-y-3">
          <h2 className="font-display text-lg font-extrabold tracking-tight">Mes fiches de présentation</h2>
          {erreur && <p className="card-soft text-sm text-destructive">{erreur}</p>}
          {!fiches && !erreur && <p className="text-sm text-muted-foreground">Chargement…</p>}
          {fiches?.length === 0 && <p className="card-soft text-sm text-muted-foreground">Tu n'as pas encore de fiche. Crée-la : l'équipe ReviseBF la relit puis la publie.</p>}
          {fiches?.map((f) => (
            <div key={f.fiche.id} className="feature-card space-y-2">
              <div className="flex items-start gap-2">
                <span className="text-2xl" aria-hidden>{emojiTypeService(f.fiche.type)}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{f.fiche.nom}</p>
                  <p className="text-xs text-muted-foreground">{nomTypeService(f.fiche.type)} · {[f.fiche.quartier, f.fiche.ville].filter(Boolean).join(", ")}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${f.fiche.publie ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{f.fiche.publie ? "Publiée" : "À valider"}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setVue({ n: "form", existant: f })} className="btn-ghost flex-1 !py-2 text-xs"><Pencil className="h-4 w-4" /> Modifier</button>
                <button onClick={() => void supprimer(f)} className="btn-ghost flex-1 !py-2 text-xs text-destructive"><Trash2 className="h-4 w-4" /> Supprimer</button>
              </div>
            </div>
          ))}
          <button onClick={() => setVue({ n: "form" })} className="btn-primary w-full"><Plus className="h-4 w-4" /> Nouvelle fiche</button>
        </div>
      )}

      <BlocAbonnementPro userId={userId} etat={etat} />

      <Link to="/services" className="btn-ghost w-full">Voir l'espace des élèves</Link>
    </div>
  );
}
