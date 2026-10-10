import { useCallback, useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { msg } from "@/lib/admin";

type Profil = { id: string; nom: string; created_at: string; last_seen: string | null; classe: string | null };
const PAGE = 30;

export function AdminUtilisateurs({ moiId }: { moiId: string }) {
  const [saisie, setSaisie] = useState("");
  const [terme, setTerme] = useState("");
  const [profils, setProfils] = useState<Profil[]>([]);
  const [admins, setAdmins] = useState<Set<string>>(new Set());
  const [fini, setFini] = useState(false);
  const [charge, setCharge] = useState(true);
  const [erreur, setErreur] = useState("");

  const lirePage = useCallback(async (debut: number, t: string) => {
    setCharge(true); setErreur("");
    try {
      let q = db.from("profiles").select("id, nom, created_at, last_seen, classe").order("created_at", { ascending: false }).range(debut, debut + PAGE - 1);
      if (t) q = q.ilike("nom", `%${t}%`);
      const { data, error } = await q;
      if (error) throw error;
      const lignes = (data ?? []) as Profil[];
      setProfils((prev) => (debut === 0 ? lignes : [...prev, ...lignes]));
      setFini(lignes.length < PAGE);
    } catch (e) { setErreur(msg(e)); } finally { setCharge(false); }
  }, []);

  useEffect(() => { void lirePage(0, terme); }, [terme, lirePage]);
  useEffect(() => {
    void (async () => {
      const { data } = await db.from("user_roles").select("user_id").eq("role", "admin");
      setAdmins(new Set(((data ?? []) as { user_id: string }[]).map((r) => r.user_id)));
    })();
  }, []);

  const chercher = (e: React.FormEvent) => { e.preventDefault(); setTerme(saisie.replace(/[%_,]/g, "").trim()); };

  const basculer = async (p: Profil) => {
    const est = admins.has(p.id);
    if (est && p.id === moiId) return window.alert("Tu ne peux pas retirer tes propres droits administrateur.");
    const question = est ? `Retirer les droits administrateur à ${p.nom} ?` : `Donner les droits administrateur à ${p.nom} ? Cette personne pourra tout modifier.`;
    if (!window.confirm(question)) return;
    const { error } = est
      ? await db.from("user_roles").delete().eq("user_id", p.id).eq("role", "admin")
      : await db.from("user_roles").insert({ user_id: p.id, role: "admin" });
    if (error) return window.alert(msg(error));
    setAdmins((prev) => { const n = new Set(prev); if (est) n.delete(p.id); else n.add(p.id); return n; });
  };

  return (
    <div className="space-y-3">
      <form onSubmit={chercher} className="flex gap-2">
        <input className="input" placeholder="Chercher par nom…" value={saisie} onChange={(e) => setSaisie(e.target.value)} />
        <button className="btn-primary !px-4" type="submit">Chercher</button>
      </form>
      {erreur && <p className="card-soft text-sm text-destructive">{erreur}</p>}
      <div className="card-soft divide-y divide-border !p-0">
        {!charge && profils.length === 0 && <p className="p-4 text-sm text-muted-foreground">Aucun utilisateur trouvé.</p>}
        {profils.map((p) => {
          const est = admins.has(p.id);
          return (
            <div key={p.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {p.nom}{p.id === moiId && <span className="font-normal text-muted-foreground"> (moi)</span>}
                  {est && <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary"><ShieldCheck className="h-3 w-3" />Admin</span>}
                </p>
                <p className="text-xs text-muted-foreground">
                  Inscrit le {new Date(p.created_at).toLocaleDateString("fr-FR")}{p.classe ? ` · ${p.classe}` : ""}
                </p>
              </div>
              <button onClick={() => void basculer(p)} disabled={est && p.id === moiId} className="pill !px-3 !py-1.5 text-xs disabled:opacity-40">
                {est ? "Retirer admin" : "Nommer admin"}
              </button>
            </div>
          );
        })}
      </div>
      {charge && <p className="text-center text-sm text-muted-foreground">Chargement…</p>}
      {!charge && !fini && <button className="btn-ghost w-full" onClick={() => void lirePage(profils.length, terme)}>Voir plus</button>}
    </div>
  );
}
