import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, X, Timer, Download, Share2 } from "lucide-react";
import { toPng } from "html-to-image";
import type { Question } from "@/data/curriculum";
import { getSettings } from "@/lib/progress";
import { foule, setEnJeu } from "@/lib/audio";

export function formatTemps(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

const TEMPS = 30;
export type Detail = { lecon: string; ok: boolean };

function bip(ok: boolean) {
  foule(ok);
}

export type Reprise = { i: number; score: number; details: Detail[]; ecoule: number };

export function Quiz({ questions, joueur, reprise, onSauve, onAnswer, onFinish }: {
  questions: Question[]; joueur?: string; reprise?: Reprise | undefined; onSauve?: (r: Reprise) => void;
  onAnswer?: (score: number, repondu: number) => void;
  onFinish: (score: number, details: Detail[], tempsMs: number) => void;
}) {
  const [i, setI] = useState(reprise?.i ?? 0);
  const [score, setScore] = useState(reprise?.score ?? 0);
  const [details, setDetails] = useState<Detail[]>(reprise?.details ?? []);
  const [choix, setChoix] = useState<number | boolean | null>(null);
  const [t, setT] = useState(TEMPS);
  const chrono = useMemo(() => getSettings().chrono, []);
  const q = questions[i]!;
  const repondu = choix !== null;
  const debut = useRef(Date.now() - (reprise?.ecoule ?? 0));
  const [ecoule, setEcoule] = useState(0);
  const [fige, setFige] = useState<number | null>(null);
  useEffect(() => { setEnJeu(true); return () => setEnJeu(false); }, []);
  useEffect(() => {
    if (fige !== null) return;
    const id = setInterval(() => setEcoule(Date.now() - debut.current), 250);
    return () => clearInterval(id);
  }, [fige]);

  const enregistrer = (ok: boolean) => {
    const s = score + (ok ? 1 : 0);
    if (ok) setScore(s);
    const suite = [...details, { lecon: q.lecon, ok }];
    setDetails(suite);
    onSauve?.({ i: i + 1, score: s, details: suite, ecoule: Date.now() - debut.current });
    onAnswer?.(s, i + 1);
  };

  useEffect(() => { setT(TEMPS); }, [i]);
  useEffect(() => {
    if (!chrono || repondu) return;
    if (t <= 0) { setChoix(-1); bip(false); enregistrer(false); return; }
    const id = setTimeout(() => setT(t - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, repondu, chrono]);

  const repondre = (v: number | boolean) => {
    if (repondu) return;
    setChoix(v);
    const ok = v === q.answer;
    bip(ok); enregistrer(ok);
  };
  const suivant = () => {
    if (i + 1 >= questions.length) { const ms = Date.now() - debut.current; setFige(ms); setEnJeu(false); onFinish(score, details, ms); }
    else { setI(i + 1); setChoix(null); }
  };

  const etat = (v: number | boolean) =>
    !repondu ? "answer" : v === q.answer ? "answer-correct" : v === choix ? "answer-wrong" : "answer opacity-60";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">{joueur ? `${joueur} · ` : ""}Question {i + 1}/{questions.length}</span>
        <span className="ml-auto flex items-center gap-2">
        <span data-guide="chrono" className="flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 font-mono text-xs font-semibold" aria-label="Temps total">⏱ {formatTemps(fige ?? ecoule)}</span>
        {chrono && <span className={`flex items-center gap-1 font-mono ${t <= 5 ? "text-destructive" : "text-muted-foreground"}`}><Timer className="h-4 w-4" />{t}s</span>}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${((i + (repondu ? 1 : 0)) / questions.length) * 100}%` }} /></div>
      <div className="card-soft">
        <span className="chip">{q.type === "qcm" ? "QCM" : "Vrai ou Faux"}</span>
        <h2 className="mt-3 font-display text-lg font-semibold leading-snug">{q.q}</h2>
      </div>
      <div className="grid gap-2.5">
        {q.type === "qcm"
          ? q.options.map((o, k) => (
              <button key={k} onClick={() => repondre(k)} className={etat(k)}>
                <span className="opt-letter">{String.fromCharCode(65 + k)}</span>{o}
              </button>
            ))
          : [true, false].map((v) => (
              <button key={String(v)} onClick={() => repondre(v)} className={etat(v)}>
                {v ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}{v ? "Vrai" : "Faux"}
              </button>
            ))}
      </div>
      {repondu && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium">{choix === q.answer ? "✅ Bonne réponse !" : choix === -1 ? "⏱ Temps écoulé" : "❌ Mauvaise réponse"}</p>
          <button onClick={suivant} className="btn-primary">{i + 1 >= questions.length ? "Voir le résultat" : "Suivante"}</button>
        </div>
      )}
    </div>
  );
}

/** Choix du nombre de questions avant de commencer. */
export function ChoixNombre({ max, onStart }: { max: number; onStart: (n: number) => void }) {
  const opts = [5, 10, 20, 30, 50].filter((n) => n < max);
  const [n, setN] = useState(Math.min(10, max));
  return (
    <div className="card-soft space-y-4">
      <h2 className="font-display text-lg font-bold">Combien de questions ?</h2>
      <p className="text-sm text-muted-foreground">{max} questions disponibles. Choisis combien tu veux en faire.</p>
      <div className="flex flex-wrap gap-2">
        {[...opts, max].map((x) => <button key={x} onClick={() => setN(x)} className={x === n ? "pill pill-on" : "pill"}>{x === max ? `Toutes (${max})` : x}</button>)}
      </div>
      <input type="range" min={1} max={max} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full accent-[var(--primary)]" aria-label="Nombre de questions" />
      <button onClick={() => onStart(n)} className="btn-primary w-full">Commencer avec {n} question{n > 1 ? "s" : ""}</button>
    </div>
  );
}

export function Resultat({ score, total, details, titres, entete, onRestart, tempsMs }: {
  tempsMs?: number; score: number; total: number; details: Detail[]; titres: Record<string, string>; entete: string; onRestart: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pct = Math.round((score / total) * 100);
  useEffect(() => { foule(pct > 50, true); }, [pct]);
  const parLecon = Object.entries(details.reduce<Record<string, { ok: number; ko: number }>>((acc, d) => {
    const x = (acc[d.lecon] ??= { ok: 0, ko: 0 }); if (d.ok) x.ok++; else x.ko++; return acc;
  }, {}));

  const image = async () => {
    if (!ref.current) return null;
    return toPng(ref.current, { pixelRatio: 2, backgroundColor: getComputedStyle(document.body).backgroundColor });
  };
  const telecharger = async () => {
    const url = await image(); if (!url) return;
    const a = document.createElement("a"); a.href = url; a.download = "ma-performance-revisebf.png"; a.click();
  };
  const partager = async () => {
    const url = await image(); if (!url) return;
    const file = new File([await (await fetch(url)).blob()], "ma-performance-revisebf.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: "Ma performance RéviseBF" }).catch(() => {});
    else telecharger();
  };

  return (
    <div className="space-y-4">
      <div ref={ref} className="card-soft space-y-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-display font-bold"><span className="flag-dot" /><span className="whitespace-nowrap">Révise<span className="text-primary">BF</span></span></span>
          <span className="text-xs text-muted-foreground">{new Date().toLocaleDateString("fr-FR")}</span>
        </div>
        <p className="text-sm font-semibold">{entete}</p>
        <div className="flex items-center gap-4">
          <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(var(--primary) ${pct * 3.6}deg, var(--muted) 0)` }}>
            <div className="grid h-20 w-20 place-items-center rounded-full bg-card font-display text-2xl font-bold">{pct}%</div>
          </div>
          <div className="space-y-1 text-sm">
            <p className="text-3xl">{pct >= 80 ? "🏆" : pct >= 50 ? "👍" : "📚"}</p>
            <p><b className="text-primary">{score}</b> validées · <b className="text-destructive">{total - score}</b> non validées</p>
            {tempsMs !== undefined && <p>⏱ Temps : <b>{formatTemps(tempsMs)}</b> · {formatTemps(tempsMs / Math.max(total, 1))} / question</p>}
            <p className="text-muted-foreground">{pct >= 80 ? "Excellent travail !" : pct >= 50 ? "Bien, continue tes efforts." : "Révise la leçon et réessaie."}</p>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Détail par leçon</p>
          {parLecon.map(([id, v]) => {
            const p = Math.round((v.ok / (v.ok + v.ko)) * 100);
            return (
              <div key={id} className="rounded-xl bg-muted/60 p-2.5 text-sm">
                <div className="flex justify-between gap-2"><span className="font-medium">{titres[id] ?? id}</span><span className="font-semibold">{p}%</span></div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-card"><div className="h-full bg-primary" style={{ width: `${p}%` }} /></div>
                <p className="mt-1 text-xs text-muted-foreground">✅ {v.ok} validée{v.ok > 1 ? "s" : ""} · ❌ {v.ko} non validée{v.ko > 1 ? "s" : ""}</p>
              </div>
            );
          })}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={partager} className="btn-primary"><Share2 className="h-4 w-4" /> Partager</button>
        <button onClick={telecharger} className="btn-ghost"><Download className="h-4 w-4" /> Enregistrer l'image</button>
        <button onClick={onRestart} className="btn-ghost">Recommencer</button>
        <Link to="/" className="btn-ghost">Accueil</Link>
      </div>
    </div>
  );
}
