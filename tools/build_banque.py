"""Convertit la banque JSON en src/data/banque.ts (questions valides uniquement)."""
import json, re, sys, collections
src, out = sys.argv[1], sys.argv[2]
d = json.load(open(src, encoding="utf-8"))
JUNK = ["Quelle affirmation est correcte à propos", "Quelle proposition correspond au contenu",
        "totalement étrangère à son domaine", "contient des notions qui peuvent être évaluées",
        "Il est impossible de vérifier", "étudie les notions, faits et mécanismes essentiels",
        "aucun fait historique", "Cette leçon exclut", "Aucune notion de cette leçon", "sans rapport avec la discipline",
        "ne comporte aucune notion", "Le thème est étudié dans le cadre", "cette affirmation inverse"]
CLS = {"6e": "6e", "5e": "5e", "4e": "4e", "3e": "3e", "2nde": "2nde", "1re": "1ere", "Terminale": "terminale"}
MAT = {"Histoire-Géographie": "histoire-geographie", "SVT": "svt"}
norm = lambda s: re.sub(r"\s+", " ", s).strip()
junk = lambda x: any(j in x["question"] + " " + " ".join(x.get("options", [])) for j in JUNK) or x["question"].startswith("FAUX")

qs = [x for x in d["questions"] if not junk(x)]
# vrais faits par leçon -> pour détecter les QCM dont les distracteurs sont aussi vrais
facts = collections.defaultdict(set)
for x in qs:
    if x["type"] == "vrai_faux" and x["bonne_reponse"] is True: facts[x["lecon"]].add(norm(x["question"]))
seen = set(); res = collections.OrderedDict(); stat = collections.Counter()
for x in qs:
    key = (CLS[x["niveau"]], MAT[x["matiere"]])
    if x["type"] == "qcm":
        wrong = [o for o in x["options"] if o != x["bonne_reponse"]]
        if any(norm(o) in facts[x["lecon"]] for o in wrong): stat["qcm_distracteur_vrai"] += 1; continue
        item = ("qcm", norm(x["question"]), [norm(o) for o in x["options"]], x["options"].index(x["bonne_reponse"]))
    else:
        item = ("vf", norm(x["question"]), x["bonne_reponse"])
    dk = key + (item[1],)
    if dk in seen: stat["doublon"] += 1; continue
    seen.add(dk)
    res.setdefault(key, collections.OrderedDict()).setdefault(x["lecon"], []).append(item); stat[item[0]] += 1
j = lambda v: json.dumps(v, ensure_ascii=False)
L = ["// GÉNÉRÉ par tools/build_banque.py à partir de banque_questions_HG_SVT_6e-Terminale.json",
     "// Uniquement les questions valides (filtre anti-remplissage). Ne pas éditer à la main.",
     "export type BQ = [string, string[], number];", "export type BV = [string, boolean];",
     "export type BLecon = { titre: string; qcm?: BQ[]; vf?: BV[] };",
     "export const BANQUE: Record<string, Record<string, BLecon[]>> = {"]
for (c, m), lecs in res.items():
    L.append(f"  {j(c)}: {{" if not any(l.startswith(f'  {j(c)}:') for l in L) else "")
L = [l for l in L if l != ""]
# reconstruire proprement par classe
by = collections.OrderedDict()
for (c, m), lecs in res.items(): by.setdefault(c, collections.OrderedDict())[m] = lecs
L = L[:5] + ["export const BANQUE: Record<string, Record<string, BLecon[]>> = {"]
for c, ms in by.items():
    L.append(f"  {j(c)}: {{")
    for m, lecs in ms.items():
        L.append(f"    {j(m)}: [")
        for t, items in lecs.items():
            qcm = [[i[1], i[2], i[3]] for i in items if i[0] == "qcm"]; vf = [[i[1], i[2]] for i in items if i[0] == "vf"]
            parts = [f"titre: {j(t)}"] + ([f"qcm: {j(qcm)}"] if qcm else []) + ([f"vf: {j(vf)}"] if vf else [])
            L.append("      { " + ", ".join(parts) + " },")
        L.append("    ],")
    L.append("  },")
L.append("};")
open(out, "w", encoding="utf-8").write("\n".join(L) + "\n")
print(dict(stat), "leçons:", sum(len(l) for ms in by.values() for l in ms.values()), "sur", len({x['lecon'] for x in d['questions']}))
