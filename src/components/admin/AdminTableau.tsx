import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import { compter, msg } from "@/lib/admin";

type Stats = { eleves: number; nouveaux: number; parties: number; partiesSemaine: number; questions: number; matieres: number };
type Inscrit = { id: string; nom: string; created_at: string };
type Appareils = { total: number; installes: number; actifs7: number };
type Partie = { id: string; classe: string; matiere: string; score: number; total: number; joue_le: string };

const depuisJours = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
const date = (s: string) => new Date(s).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export function AdminTableau() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [inscrits, setInscrits] = useState<Inscrit[]>([]);
  const [parties, setParties] = useState<Partie[]>([]);
  const [erreur, setErreur] = useState("");
  const [appareils, setAppareils] = useState<Appareils | null>(null);
  const [appareilsErreur, setAppareilsErreur] = useState(false);

  useEffect(() => {
    let annule = false;
    (async () => {
      try {
        // Une ligne = un compte réel (table appareils_comptes), jamais deux fois le même.
        const [total, installes, actifs7] = await Promise.all([
          compter("appareils_comptes"),
          compter("appareils_comptes", (q) => q.eq("installe", true)),
          compter("appareils_comptes", (q) => q.gte("derniere_vue", depuisJours(7))),
        ]);
        if (!annule) setAppareils({ total, installes, actifs7 });
      } catch { if (!annule) setAppareilsErreur(true); }
    })();
    return () => { annule = true; };
  }, []);

  useEffect(() => {
    let annule = false;
    (async () => {
      try {
        const [eleves, nouveaux, nbParties, partiesSemaine, questions, matieres, ins, par] = await Promise.all([
          compter("profiles"),
          compter("profiles", (q) => q.gte("created_at", depuisJours(7))),
          compter("resultats"),
          compter("resultats", (q) => q.gte("joue_le", depuisJours(7))),
          compter("questions"),
          compter("matieres"),
          db.from("profiles").select("id, nom, created_at").order("created_at", { ascending: false }).limit(5),
          db.from("resultats").select("id, classe, matiere, score, total, joue_le").order("joue_le", { ascending: false }).limit(8),
        ]);
        if (annule) return;
        setStats({ eleves, nouveaux, parties: nbParties, partiesSemaine, questions, matieres });
        setInscrits((ins.data ?? []) as Inscrit[]);
        setParties((par.data ?? []) as Partie[]);
      } catch (e) {
        if (!annule) setErreur(msg(e));
      }
    })();
    return () => { annule = true; };
  }, []);

  if (erreur) return <p className="card-soft text-sm text-destructive">Impossible de charger les chiffres : {erreur}<br />Vérifie que supabase-setup-v2.sql a bien été exécuté.</p>;
  if (!stats) return <p className="text-sm text-muted-foreground">Chargement…</p>;

  const cartes: [string, number][] = [
    ["Élèves inscrits", stats.eleves],
    ["Nouveaux (7 jours)", stats.nouveaux],
    ["Parties jouées", stats.parties],
    ["Parties (7 jours)", stats.partiesSemaine],
    ["Questions en base", stats.questions],
    ["Matières en base", stats.matieres],
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        {cartes.map(([titre, n]) => (
          <div key={titre} className="feature-card">
            <p className="font-display text-2xl font-bold text-primary">{n.toLocaleString("fr-FR")}</p>
            <p className="mt-1 text-xs text-muted-foreground">{titre}</p>
          </div>
        ))}
      </div>
      <section>
        <h2 className="mb-2 font-display text-base font-bold">Utilisateurs de l'application</h2>
        {appareilsErreur && <p className="card-soft text-sm text-destructive">Compteur indisponible : exécute supabase-appareils-v2.sql dans Supabase.</p>}
        {appareils && (
          <>
            <div className="grid grid-cols-3 gap-3">
              {([["Utilisateurs (comptes réels)", appareils.total], ["Application installée", appareils.installes], ["Actifs (7 jours)", appareils.actifs7]] as [string, number][]).map(([titre, n]) => (
                <div key={titre} className="feature-card">
                  <p className="font-display text-2xl font-bold text-primary">{n.toLocaleString("fr-FR")}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{titre}</p>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Chaque compte connecté est compté une seule fois, même s'il change de téléphone ou se reconnecte. Les visiteurs sans compte, les robots et les aperçus de liens ne sont pas comptés. Le comptage reprend quand chaque personne rouvre l'application.</p>
          </>
        )}
      </section>
      {stats.questions === 0 && (
        <p className="card-soft text-sm">La base ne contient pas encore de questions : l'application utilise le contenu intégré. Va dans l'onglet <b>Contenu</b> pour l'importer et pouvoir le modifier.</p>
      )}
      <section>
        <h2 className="mb-2 font-display text-base font-bold">Derniers inscrits</h2>
        <div className="card-soft divide-y divide-border !p-0">
          {inscrits.length === 0 && <p className="p-4 text-sm text-muted-foreground">Aucun inscrit.</p>}
          {inscrits.map((p) => (
            <div key={p.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <span className="font-medium">{p.nom}</span><span className="text-xs text-muted-foreground">{date(p.created_at)}</span>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-2 font-display text-base font-bold">Dernières parties synchronisées</h2>
        <div className="card-soft divide-y divide-border !p-0">
          {parties.length === 0 && <p className="p-4 text-sm text-muted-foreground">Aucune partie pour l'instant.</p>}
          {parties.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              <span className="truncate">{p.classe} · {p.matiere}</span>
              <span className="shrink-0 text-xs"><b>{p.score}/{p.total}</b> <span className="text-muted-foreground">· {date(p.joue_le)}</span></span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
