import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronRight, GraduationCap, Lock, WifiOff } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { RessourceCours } from "@/components/cours/RessourceCours";
import { CLASSES, getClasse } from "@/data/curriculum";
import { db } from "@/lib/db";
import { useUser } from "@/lib/auth";
import { useEnLigne } from "@/lib/reseau";
import { msg } from "@/lib/admin";
import { prechargerLiens, lireTable, type Chapitre, type LeconCours, type Ressource } from "@/lib/cours";
import { marquerVue, PARTAGES_REQUIS, usePartages } from "@/lib/partage";
import { Partager } from "@/components/Partager";
import { cheminsInseres } from "@/lib/cours-texte";

export const Route = createFileRoute("/cours")({
  validateSearch: (s: Record<string, unknown>) => ({
    classe: typeof s["classe"] === "string" ? s["classe"] : "",
    matiere: typeof s["matiere"] === "string" ? s["matiere"] : "",
    lecon: typeof s["lecon"] === "string" ? s["lecon"] : "",
  }),
  head: () => ({ meta: [
    { title: "Cours en ligne — RéviseBF" },
    { name: "description", content: "Vidéos, PDF et leçons à lire en ligne, de la 6e à la Terminale." },
    { property: "og:title", content: "Cours en ligne — RéviseBF" },
    { property: "og:description", content: "Des cours en vidéo, PDF et texte pour réviser." },
  ] }),
  component: CoursPage,
});

function CoursPage() {
  const { classe, matiere, lecon } = Route.useSearch();
  const { user, pret } = useUser();
  const enLigne = useEnLigne();
  return (
    <AppShell>
      <h1 className="mb-1 flex items-center gap-2 font-display text-2xl font-bold"><GraduationCap className="h-6 w-6 text-primary" /> Cours en ligne</h1>
      <p className="mb-4 text-sm text-muted-foreground">Vidéos, PDF et leçons à lire. Il faut un compte et une connexion Internet.</p>
      {!enLigne ? (
        <div className="card-soft space-y-2 text-center">
          <WifiOff className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="font-semibold">Pas de connexion Internet</p>
          <p className="text-sm text-muted-foreground">Les cours en ligne ne sont pas disponibles hors ligne. Reconnecte-toi, ou fais un quiz en attendant.</p>
          <Link to="/classique" className="btn-ghost w-full">Faire un quiz</Link>
        </div>
      ) : !pret ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : !user ? (
        <div className="card-soft space-y-3 text-center">
          <Lock className="mx-auto h-8 w-8 text-primary" />
          <p className="font-semibold">Connecte-toi pour accéder aux cours</p>
          <p className="text-sm text-muted-foreground">Crée un compte gratuit ou connecte-toi, puis reviens ici.</p>
          <Link to="/auth" search={{ next: "/cours" }} className="btn-primary w-full">Connexion / Inscription</Link>
        </div>
      ) : lecon ? <VueLecon id={lecon} />
        : matiere && classe ? <VueChapitres classe={classe} matiere={matiere} />
        : classe ? <VueMatieres classe={classe} />
        : <VueClasses />}
    </AppShell>
  );
}

function useChargement<T>(chercher: () => Promise<T>, cle: string) {
  const [data, setData] = useState<T | null>(null);
  const [erreur, setErreur] = useState("");
  useEffect(() => {
    let annule = false;
    setData(null); setErreur("");
    chercher().then((d) => { if (!annule) setData(d); }).catch((e) => { if (!annule) setErreur(msg(e)); });
    return () => { annule = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle]);
  return { data, erreur };
}
const Erreur = ({ texte }: { texte: string }) => (
  <p className="card-soft text-sm text-destructive">Impossible de charger les cours : {texte}<br />Vérifie ta connexion et réessaie.</p>
);

function VueClasses() {
  return (
    <div className="space-y-2">
      <h2 className="font-display text-base font-bold">Choisis ta classe</h2>
      {CLASSES.map((c) => (
        <Link key={c.id} to="/cours" search={{ classe: c.id, matiere: "", lecon: "" }} className="feature-card flex items-center justify-between">
          <span><span className="font-semibold">{c.nom}</span><span className="ml-2 text-xs text-muted-foreground">{c.cycle}</span></span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      ))}
    </div>
  );
}

function VueMatieres({ classe }: { classe: string }) {
  const c = getClasse(classe);
  const { data, erreur } = useChargement(async () => {
    const { data, error } = await db.from("cours_chapitres").select("matiere").eq("classe", classe).eq("publie", true);
    if (error) throw error;
    const n: Record<string, number> = {};
    for (const r of (data ?? []) as { matiere: string }[]) n[r.matiere] = (n[r.matiere] ?? 0) + 1;
    return n;
  }, classe);
  if (!c) return <p className="text-sm text-muted-foreground">Classe introuvable.</p>;
  if (erreur) return <Erreur texte={erreur} />;
  return (
    <div className="space-y-2">
      <h2 className="font-display text-base font-bold">{c.nom} — choisis une matière</h2>
      {!data && <p className="text-sm text-muted-foreground">Chargement…</p>}
      {data && c.matieres.map((m) => {
        const n = data[m.id] ?? 0;
        const contenu = (
          <>
            <span className="flex items-center gap-3"><span className="text-xl">{m.emoji}</span><span className="font-semibold">{m.nom}</span></span>
            <span className="text-xs text-muted-foreground">{n > 0 ? `${n} chapitre${n > 1 ? "s" : ""}` : "Bientôt"}</span>
          </>
        );
        return n > 0
          ? <Link key={m.id} to="/cours" search={{ classe, matiere: m.id, lecon: "" }} className="feature-card flex items-center justify-between">{contenu}</Link>
          : <div key={m.id} className="feature-card flex items-center justify-between opacity-60">{contenu}</div>;
      })}
    </div>
  );
}

function VueChapitres({ classe, matiere }: { classe: string; matiere: string }) {
  const m = getClasse(classe)?.matieres.find((x) => x.id === matiere);
  const { data, erreur } = useChargement(async () => {
    const chapitres = await lireTable<Chapitre>("cours_chapitres", (q) => q.eq("classe", classe).eq("matiere", matiere).eq("publie", true));
    if (!chapitres.length) return { chapitres, lecons: [] as LeconCours[] };
    const lecons = await lireTable<LeconCours>("cours_lecons", (q) => q.in("chapitre_id", chapitres.map((c) => c.id)).eq("publie", true));
    return { chapitres, lecons };
  }, `${classe}/${matiere}`);
  if (erreur) return <Erreur texte={erreur} />;
  if (!data) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  return (
    <div className="space-y-4">
      <h2 className="font-display text-base font-bold">{m?.emoji} {m?.nom} — {getClasse(classe)?.nom}</h2>
      {data.chapitres.length === 0 && <p className="text-sm text-muted-foreground">Aucun cours publié pour le moment.</p>}
      {data.chapitres.map((ch, i) => {
        const ls = data.lecons.filter((l) => l.chapitre_id === ch.id);
        return (
          <section key={ch.id} className="card-soft !p-0">
            <h3 className="border-b border-border px-4 py-3 font-display text-sm font-bold"><span className="text-primary">Chapitre {i + 1} · </span>{ch.titre}</h3>
            {ls.length === 0 && <p className="px-4 py-3 text-sm text-muted-foreground">Leçons bientôt disponibles.</p>}
            {ls.map((l) => (
              <Link key={l.id} to="/cours" search={{ classe: "", matiere: "", lecon: l.id }} className="flex items-center justify-between gap-2 border-b border-border px-4 py-3 text-sm last:border-b-0 hover:bg-muted">
                <span>{l.titre}</span><ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </section>
        );
      })}
    </div>
  );
}

function VueLecon({ id }: { id: string }) {
  const { user } = useUser();
  const partages = usePartages(user?.id);
  const debloque = partages >= PARTAGES_REQUIS;
  useEffect(() => { if (debloque && user) void marquerVue(id, user.id); }, [debloque, id, user]);
  if (!debloque) return (
    <div className="space-y-3">
      <div className="card-soft space-y-2 text-center">
        <Lock className="mx-auto h-8 w-8 text-primary" />
        <p className="font-semibold">Partage RéviseBF pour débloquer les cours</p>
        <p className="text-sm text-muted-foreground">Envoie le lien de l'application à au moins {PARTAGES_REQUIS} amis pour lire ce cours.</p>
        <p className="font-display text-2xl font-bold text-primary">{partages} / {PARTAGES_REQUIS}</p>
        <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${(partages / PARTAGES_REQUIS) * 100}%` }} /></div>
      </div>
      <Partager titre="Partager à mes amis" texte="Choisis un ami dans WhatsApp (ou une autre appli) et envoie-lui vraiment le lien. Copier le lien ne compte pas." />
    </div>
  );
  return <ContenuLecon id={id} />;
}

function ContenuLecon({ id }: { id: string }) {
  const { data, erreur } = useChargement(async () => {
    const { data: l, error } = await db.from("cours_lecons").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    const ressources = l ? await lireTable<Ressource>("cours_ressources", (q) => q.eq("lecon_id", id)) : [];
    const chemins = ressources.flatMap((r) => [...(r.chemin ? [r.chemin] : []), ...cheminsInseres(r.contenu ?? "")]);
    await prechargerLiens(chemins).catch(() => {});
    return { lecon: (l ?? null) as LeconCours | null, ressources };
  }, id);
  if (erreur) return <Erreur texte={erreur} />;
  if (!data) return <p className="text-sm text-muted-foreground">Chargement…</p>;
  if (!data.lecon) return <p className="card-soft text-sm">Cette leçon n'est pas disponible.</p>;
  return (
    <div className="-mx-3 space-y-4 sm:mx-0">
      <h2 className="px-1 font-display text-2xl font-bold leading-tight">{data.lecon.titre}</h2>
      {data.ressources.length === 0 && <p className="text-sm text-muted-foreground">Le contenu de cette leçon arrive bientôt.</p>}
      {data.ressources.map((r) => <RessourceCours key={r.id} r={r} />)}
    </div>
  );
}
