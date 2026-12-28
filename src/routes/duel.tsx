import { NOINDEX } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Copy, Crown, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Picker } from "@/components/Picker";
import { ChoixNombre, Quiz, formatTemps } from "@/components/Quiz";
import { foule } from "@/lib/audio";
import { assurerQuestions } from "@/lib/contenu";
import { getClasse, getMatiere, nbQuestions, shuffle, type Question } from "@/data/curriculum";
import { supabase } from "@/integrations/supabase/client";
import { nomAffiche, useUser } from "@/lib/auth";
import { saveResultat } from "@/lib/progress";
import { useEnLigne } from "@/lib/reseau";

export const Route = createFileRoute("/duel")({
  head: () => ({ meta: [
    { title: "Duel en ligne — RéviseBF" },
    { name: "description", content: "Crée un duel, partage le code à tes amis et affrontez-vous sur les mêmes questions." },
    { property: "og:title", content: "Duel en ligne — RéviseBF" },
    { property: "og:description", content: "Plusieurs joueurs, mêmes questions, un classement final." },
    NOINDEX,
  ] }),
  component: Duel,
});

type DuelRow = { id: string; code: string; host_id: string; classe: string; matiere: string; questions: Question[]; statut: string };
type Joueur = { id: string; user_id: string; nom: string; score: number; repondu: number; temps_ms: number; fini: boolean; fini_at: string | null };

const genCode = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");

function Duel() {
  const { user, pret } = useUser();
  const enLigne = useEnLigne();
  const [duelId, setDuelIdRaw] = useState<string | null>(null);
  useEffect(() => { const v = sessionStorage.getItem("duel-actif"); if (v) setDuelIdRaw(v); }, []);
  const setDuelId = (v: string | null) => { if (v) sessionStorage.setItem("duel-actif", v); else sessionStorage.removeItem("duel-actif"); setDuelIdRaw(v); };

  if (!enLigne) return (
    <AppShell>
      <div className="card-soft space-y-3 text-center">
        <div className="text-5xl">📡</div>
        <h1 className="font-display text-2xl font-bold">Duel en ligne</h1>
        <p className="text-sm text-muted-foreground">Les duels nécessitent une connexion. Reconnecte-toi à Internet pour jouer contre tes amis.</p>
        <Link to="/classique" className="btn-primary w-full">Jouer en solo en attendant</Link>
      </div>
    </AppShell>
  );
  if (!pret) return <AppShell><p className="text-sm text-muted-foreground">Chargement…</p></AppShell>;
  if (!user) return (
    <AppShell>
      <div className="card-soft space-y-3 text-center">
        <div className="text-5xl">⚔️</div>
        <h1 className="font-display text-2xl font-bold">Duel en ligne</h1>
        <p className="text-sm text-muted-foreground">Pour lancer ou rejoindre un duel, connecte-toi ou crée ton compte gratuitement avec ton e-mail ou ton numéro.</p>
        <Link to="/auth" search={{ next: "/duel" }} className="btn-primary w-full">Se connecter / S'inscrire</Link>
      </div>
    </AppShell>
  );
  return duelId ? <Salon duelId={duelId} userId={user.id} onQuit={() => setDuelId(null)} /> : <Accueil userId={user.id} nom={nomAffiche(user)} onDuel={setDuelId} />;
}

function Accueil({ userId, nom, onDuel }: { userId: string; nom: string; onDuel: (id: string) => void }) {
  const [code, setCode] = useState(""); const [err, setErr] = useState(""); const [load, setLoad] = useState(false);
  const [choix, setChoix] = useState<{ classe: string; matiere: string } | null>(null);
  const [mode, setMode] = useState<"lancer" | "rejoindre" | null>(null);

  const creer = async (n: number) => {
    if (!choix) return; setLoad(true); setErr("");
    try { await assurerQuestions(choix.classe); } catch { setLoad(false); return setErr("Impossible de charger les questions, vérifie ta connexion."); }
    const qs = shuffle(getMatiere(choix.classe, choix.matiere)!.questions).slice(0, n);
    let data: { id: string } | null = null; let error: unknown = null;
    for (let k = 0; k < 3 && !data; k++) {
      const r = await supabase.from("duels").insert({ code: genCode(), host_id: userId, classe: choix.classe, matiere: choix.matiere, questions: qs as never }).select("id").single();
      data = r.data; error = r.error;
    }
    if (error || !data) { setLoad(false); return setErr("Impossible de créer le duel, réessaie."); }
    const j = await supabase.from("duel_joueurs").insert({ duel_id: data.id, user_id: userId, nom });
    if (j.error) { setLoad(false); return setErr("Impossible de rejoindre ton propre duel, réessaie."); }
    onDuel(data.id);
  };
  const rejoindre = async () => {
    setErr(""); const c = code.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(c)) return setErr("Le code contient 6 caractères.");
    setLoad(true);
    const { data } = await supabase.from("duels").select("id, statut").eq("code", c).maybeSingle();
    if (!data) { setLoad(false); return setErr("Aucun duel avec ce code."); }
    const { data: deja } = await supabase.from("duel_joueurs").select("id").eq("duel_id", data.id).eq("user_id", userId).maybeSingle();
    if (!deja) {
      if (data.statut !== "attente") { setLoad(false); return setErr("Ce duel a déjà commencé."); }
      const j = await supabase.from("duel_joueurs").insert({ duel_id: data.id, user_id: userId, nom });
      if (j.error) { setLoad(false); return setErr("Impossible de rejoindre ce duel, réessaie."); }
    }
    onDuel(data.id);
  };

  if (!mode) return (
    <AppShell>
      <h1 className="mb-1 font-display text-2xl font-bold">⚔️ Duel en ligne</h1>
      <p className="mb-5 text-sm text-muted-foreground">Affronte un ami en direct sur les mêmes questions. Que veux-tu faire ?</p>
      <div className="space-y-3">
        <button onClick={() => setMode("lancer")} className="feature-card block w-full text-left">
          <p className="font-display text-lg font-bold">🚀 Je lance un duel</p>
          <p className="text-sm text-muted-foreground">Tu choisis la matière, tu reçois un <b>code</b>, et tu l'envoies à ton ami.</p>
        </button>
        <button onClick={() => setMode("rejoindre")} className="feature-card block w-full text-left">
          <p className="font-display text-lg font-bold">🔑 J'ai reçu un code</p>
          <p className="text-sm text-muted-foreground">Un ami t'a envoyé un code de 6 caractères : tape-le pour entrer dans son duel.</p>
        </button>
      </div>
    </AppShell>
  );
  return (
    <AppShell>
      <button onClick={() => { setMode(null); setErr(""); }} className="mb-3 text-sm text-primary">← Retour</button>
      {mode === "rejoindre" ? (
        <div className="card-soft space-y-3">
          <h2 className="font-display text-lg font-bold">🔑 Rejoindre le duel d'un ami</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Tape ci-dessous le code reçu (6 lettres ou chiffres).</li>
            <li>Touche « Rejoindre ».</li>
            <li>Attends que ton ami lance la partie : les questions s'ouvrent toutes seules.</li>
          </ol>
          <input className="input text-center font-mono text-2xl uppercase tracking-widest" placeholder="EX : AB12CD" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} onKeyDown={(e) => e.key === "Enter" && rejoindre()} />
          <button onClick={rejoindre} disabled={load} className="btn-primary w-full">Rejoindre</button>
        </div>
      ) : (
        <div className="card-soft space-y-3">
          <h2 className="font-display text-lg font-bold">🚀 Lancer un duel</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Choisis la classe et la matière.</li>
            <li>Choisis le nombre de questions : un code apparaît.</li>
            <li>Envoie ce code à ton ami, puis touche « Lancer » quand il est arrivé.</li>
          </ol>
          {!choix ? <Picker cta="Continuer" onPick={(classe, matiere) => setChoix({ classe, matiere })} /> : (
            <>
              <p className="text-sm">{getClasse(choix.classe)!.nom} · {getMatiere(choix.classe, choix.matiere)!.nom} <button className="text-primary" onClick={() => setChoix(null)}>changer</button></p>
              <ChoixNombre max={nbQuestions(getMatiere(choix.classe, choix.matiere)!)} onStart={creer} />
            </>
          )}
        </div>
      )}
      {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
    </AppShell>
  );
}

function Salon({ duelId, userId, onQuit }: { duelId: string; userId: string; onQuit: () => void }) {
  const [duel, setDuel] = useState<DuelRow | null>(null);
  const [joueurs, setJoueurs] = useState<Joueur[]>([]);
  const [copie, setCopie] = useState(false);
  const [lance, setLance] = useState(false);
  const [errLance, setErrLance] = useState("");

  const charger = useCallback(async () => {
    const [d, j] = await Promise.all([
      supabase.from("duels").select("*").eq("id", duelId).single(),
      supabase.from("duel_joueurs").select("*").eq("duel_id", duelId),
    ]);
    if (d.data) setDuel(d.data as unknown as DuelRow);
    if (j.data) setJoueurs(j.data as Joueur[]);
  }, [duelId]);

  useEffect(() => {
    charger();
    const ch = supabase.channel(`duel-${duelId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "duels", filter: `id=eq.${duelId}` }, charger)
      .on("postgres_changes", { event: "*", schema: "public", table: "duel_joueurs", filter: `duel_id=eq.${duelId}` }, charger)
      .subscribe();
    const poll = setInterval(charger, 2000);
    return () => { clearInterval(poll); supabase.removeChannel(ch); };
  }, [duelId, charger]);

  if (!duel) return <AppShell><p className="text-sm text-muted-foreground">Chargement du duel…</p></AppShell>;
  const moi = joueurs.find((j) => j.user_id === userId);
  const hote = duel.host_id === userId;
  const total = duel.questions.length;
  const classement = [...joueurs].sort((a, b) => b.score - a.score || (a.fini ? a.temps_ms : 9e9) - (b.fini ? b.temps_ms : 9e9));
  const tousFinis = joueurs.length > 0 && joueurs.every((j) => j.fini);
  const titre = `${getClasse(duel.classe)?.nom} · ${getMatiere(duel.classe, duel.matiere)?.nom}`;

  if (duel.statut === "attente") return (
    <AppShell title="Salon du duel">
      <div className="card-soft space-y-4 text-center">
        <p className="text-sm text-muted-foreground">{titre} · {total} questions</p>
        <p className="text-sm font-semibold">Code du duel</p>
        <p className="font-mono text-4xl font-bold tracking-[0.3em] text-primary">{duel.code}</p>
        <div className="flex flex-wrap justify-center gap-2"><button onClick={() => { navigator.clipboard.writeText(duel.code); setCopie(true); }} className="btn-ghost"><Copy className="h-4 w-4" /> Copier le code</button><button onClick={() => { navigator.clipboard.writeText(`Rejoins mon duel RéviseBF avec le code ${duel.code} : ${window.location.origin}/duel`); setCopie(true); }} className="btn-ghost"><Copy className="h-4 w-4" /> Copier l'invitation</button></div>{copie && <p className="text-xs text-primary">Copié ! Envoie-le à tes amis.</p>}
        <div className="space-y-2 text-left">
          <p className="flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4" /> Joueurs ({joueurs.length})</p>
          {joueurs.map((j) => <div key={j.id} className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2 text-sm">{j.user_id === duel.host_id && <Crown className="h-4 w-4 text-accent-foreground" />}{j.nom}{j.user_id === userId && " (toi)"}</div>)}
        </div>
        {hote ? (
          <button disabled={joueurs.length < 2 || lance} onClick={async () => {
            setLance(true); setErrLance("");
            const { data, error } = await supabase.from("duels").update({ statut: "en_cours" }).eq("id", duelId).select("id");
            if (error || !data?.length) { setLance(false); setErrLance("Impossible de lancer le duel. Vérifie ta connexion et réessaie."); return; }
            charger();
          }} className="btn-primary w-full">
            {joueurs.length < 2 ? "En attente d'au moins un ami…" : "Lancer le duel"}
          </button>
        ) : <p className="text-sm text-muted-foreground">Tu as bien rejoint le duel ✅ Les questions s'ouvriront automatiquement dès que l'hôte appuiera sur « Lancer le duel ».</p>}
        {errLance && <p className="text-sm text-destructive">{errLance}</p>}
        <button onClick={async () => { if (!window.confirm("Quitter ce duel ?")) return; if (!hote && moi) await supabase.from("duel_joueurs").delete().eq("id", moi.id); onQuit(); }} className="text-xs text-muted-foreground underline">Quitter</button>
      </div>
    </AppShell>
  );

  if (moi && !moi.fini) return (
    <AppShell title={titre}>
      <Quiz questions={duel.questions} joueur={moi.nom}
        onAnswer={(score, repondu) => { supabase.from("duel_joueurs").update({ score, repondu }).eq("id", moi.id).then(); }}
        onFinish={async (score, _d, tempsMs) => {
          await supabase.from("duel_joueurs").update({ score, repondu: total, temps_ms: tempsMs, fini: true, fini_at: new Date().toISOString() }).eq("id", moi.id);
          saveResultat({ date: Date.now(), classe: duel.classe, matiere: duel.matiere, score, total, mode: "duel", tempsMs });
          foule(score / total > 0.5, true);
          charger();
        }} />
      <div className="card-soft mt-5 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Classement en direct</p>
        {classement.map((j) => (
          <div key={j.id} className="flex justify-between text-sm"><span>{j.nom}{j.user_id === userId && " (toi)"}</span><span className="font-semibold">{j.score} pts · {j.repondu}/{total}</span></div>
        ))}
      </div>
    </AppShell>
  );

  const medaille = ["🥇", "🥈", "🥉"];
  return (
    <AppShell title="Classement">
      <div className="card-soft space-y-4">
        <div className="text-center">
          <div className="text-5xl">🏆</div>
          <h1 className="font-display text-2xl font-bold">{tousFinis ? `${classement[0]?.nom} gagne !` : "Classement en direct"}</h1>
          <p className="text-sm text-muted-foreground">{titre} · code {duel.code}</p>
        </div>
        <div className="space-y-2">
          {classement.map((j, k) => (
            <div key={j.id} className={`flex items-center gap-3 rounded-xl p-3 ${k === 0 ? "bg-gold/30" : "bg-muted/60"}`}>
              <span className="w-8 text-center text-xl">{medaille[k] ?? `${k + 1}e`}</span>
              <span className="flex-1 font-semibold">{j.nom}{j.user_id === userId && " (toi)"}<span className="block text-xs font-normal text-muted-foreground">{j.fini ? `Terminé en ${formatTemps(j.temps_ms)}` : `En cours… ${j.repondu}/${total}`}</span></span>
              <span className="font-display text-lg font-bold">{j.score}/{total}</span>
            </div>
          ))}
        </div>
        <button onClick={onQuit} className="btn-primary w-full">Nouveau duel</button>
      </div>
    </AppShell>
  );
}
