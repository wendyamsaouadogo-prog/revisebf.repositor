// Contenu pédagogique. Pour ajouter du contenu : ajouter une leçon ou des
// questions dans le tableau d'une matière. Format compact :
// Q = [question, [choix...], indexBonneRéponse]   (QCM)
// V = [affirmation, vrai/faux]                     (Vrai/Faux)

export type Question =
  | { type: "qcm"; q: string; options: string[]; answer: number; lecon: string; explication?: string | undefined }
  | { type: "vf"; q: string; answer: boolean; lecon: string; explication?: string | undefined };

export type Lecon = { id: string; titre: string; nb?: number };
export type Matiere = { id: string; nom: string; emoji: string; lecons: Lecon[]; questions: Question[] };
export type Classe = { id: string; nom: string; cycle: "Post-primaire" | "Secondaire"; matieres: Matiere[] };

type Q = [string, string[], number];
type V = [string, boolean];
type L = { titre: string; qcm?: Q[]; vf?: V[] };

const slug = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function matiere(id: string, nom: string, emoji: string, lecons: L[]): Matiere {
  const ls: Lecon[] = lecons.map((l) => ({ id: slug(l.titre), titre: l.titre }));
  const questions: Question[] = lecons.flatMap((l, i) => [
    ...(l.qcm ?? []).map(([q, options, answer]) => ({ type: "qcm" as const, q, options, answer, lecon: ls[i]!.id })),
    ...(l.vf ?? []).map(([q, answer]) => ({ type: "vf" as const, q, answer, lecon: ls[i]!.id })),
  ]);
  return { id, nom, emoji, lecons: ls, questions };
}

const HG = (l: L[]) => matiere("histoire-geographie", "Histoire-Géographie", "🌍", l);
const SVT = (l: L[]) => matiere("svt", "SVT", "🌱", l);
const PC = (l: L[]) => matiere("physique-chimie", "Physique-Chimie", "⚗️", l);
const MATHS = (l: L[]) => matiere("mathematiques", "Mathématiques", "📐", l);

import { BANQUE } from "./banque";
import { chargerNouvelle, type Nouvelle } from "./questions";
import { SOMMAIRE } from "./sommaire";
import type { BLecon } from "./banque";

const BASE: Classe[] = [
  {
    id: "6e", nom: "6e", cycle: "Post-primaire",
    matieres: [
      HG([
        { titre: "Les débuts de l'humanité", qcm: [["Sur quel continent sont apparus les premiers hommes ?", ["Europe", "Afrique", "Asie", "Amérique"], 1], ["Comment appelle-t-on la période avant l'invention de l'écriture ?", ["Antiquité", "Moyen Âge", "Préhistoire", "Époque moderne"], 2]], vf: [["La découverte du feu a changé la vie des premiers hommes.", true]] },
        { titre: "La Terre et sa représentation", qcm: [["Quel instrument indique le nord ?", ["La boussole", "Le thermomètre", "Le baromètre", "La règle"], 0]], vf: [["L'équateur partage la Terre en deux hémisphères.", true]] },
      ]),
      SVT([
        { titre: "Le monde vivant", qcm: [["Lequel est un être vivant ?", ["Une pierre", "Un manguier", "L'eau", "Le sable"], 1], ["De quoi une plante verte a-t-elle besoin pour fabriquer sa matière ?", ["De lumière", "D'obscurité", "De sel", "De plastique"], 0]], vf: [["Tous les êtres vivants naissent, se nourrissent et meurent.", true]] },
        { titre: "La respiration", qcm: [["Quel gaz les animaux absorbent-ils en respirant ?", ["Le dioxyde de carbone", "L'azote", "Le dioxygène", "L'hélium"], 2]], vf: [["Les poissons respirent avec des poumons.", false]] },
      ]),
      MATHS([
        { titre: "Nombres entiers et décimaux", qcm: [["Combien vaut 7 × 8 ?", ["54", "56", "64", "48"], 1], ["Quel est le plus grand nombre ?", ["3,5", "3,45", "3,05", "3,409"], 0]], vf: [["0,5 est égal à la moitié de 1.", true]] },
        { titre: "Figures planes", qcm: [["Combien de côtés a un triangle ?", ["2", "3", "4", "5"], 1]], vf: [["Un carré a quatre angles droits.", true]] },
      ]),
    ],
  },
  {
    id: "5e", nom: "5e", cycle: "Post-primaire",
    matieres: [
      HG([
        { titre: "Les grands empires africains", qcm: [["Quel empire avait pour souverain célèbre Kankou Moussa ?", ["L'empire du Mali", "L'empire romain", "L'empire perse", "L'empire chinois"], 0], ["Quelle ville était un grand centre de savoir de l'empire du Mali ?", ["Tombouctou", "Paris", "Rome", "Le Caire"], 0]], vf: [["Les royaumes moose se sont développés sur le territoire de l'actuel Burkina Faso.", true]] },
        { titre: "Les milieux naturels", qcm: [["Quel climat domine au Burkina Faso ?", ["Polaire", "Tropical", "Tempéré", "Montagnard"], 1]], vf: [["Le Sahel est une zone très humide.", false]] },
      ]),
      SVT([
        { titre: "La nutrition des plantes", qcm: [["Par quel organe la plante absorbe-t-elle l'eau du sol ?", ["Les feuilles", "Les fleurs", "Les racines", "Les fruits"], 2], ["Comment appelle-t-on la fabrication de matière par la plante à la lumière ?", ["Digestion", "Photosynthèse", "Fermentation", "Respiration"], 1]], vf: [["La chlorophylle donne la couleur verte aux feuilles.", true]] },
        { titre: "Le sol", qcm: [["Quel élément enrichit le sol en matière organique ?", ["Le plastique", "L'humus", "Le verre", "Le fer"], 1]], vf: [["Les feux de brousse protègent la fertilité des sols.", false]] },
      ]),
      MATHS([
        { titre: "Fractions", qcm: [["Quelle fraction est égale à 1/2 ?", ["2/3", "3/6", "1/4", "2/5"], 1], ["Combien font 1/4 + 1/4 ?", ["1/8", "2/8", "1/2", "1"], 2]], vf: [["3/3 est égal à 1.", true]] },
        { titre: "Angles et triangles", qcm: [["Quelle est la somme des angles d'un triangle ?", ["90°", "180°", "270°", "360°"], 1]], vf: [["Un angle obtus mesure moins de 90°.", false]] },
      ]),
    ],
  },
  {
    id: "4e", nom: "4e", cycle: "Post-primaire",
    matieres: [
      HG([
        { titre: "La traite négrière", qcm: [["Quel commerce reliait l'Europe, l'Afrique et l'Amérique ?", ["Le commerce triangulaire", "La route de la soie", "Le commerce transsaharien uniquement", "Le commerce du pétrole"], 0], ["Sur quelle île sénégalaise se trouve un lieu de mémoire de la traite ?", ["Gorée", "Madagascar", "Zanzibar", "Bioko"], 0]], vf: [["La traite atlantique a profondément affaibli démographiquement l'Afrique.", true]] },
        { titre: "La population du Burkina Faso", qcm: [["Quelle est la capitale du Burkina Faso ?", ["Bobo-Dioulasso", "Koudougou", "Ouagadougou", "Ouahigouya"], 2]], vf: [["La population burkinabè est majoritairement jeune.", true]] },
      ]),
      SVT([
        { titre: "La digestion", qcm: [["Où commence la digestion ?", ["Dans l'estomac", "Dans la bouche", "Dans l'intestin grêle", "Dans le foie"], 1], ["Où les nutriments passent-ils dans le sang ?", ["Intestin grêle", "Œsophage", "Bouche", "Rein"], 0]], vf: [["Les enzymes digestives transforment les aliments.", true]] },
        { titre: "La circulation sanguine", qcm: [["Quel organe pompe le sang ?", ["Le poumon", "Le cœur", "Le cerveau", "L'estomac"], 1]], vf: [["Les globules rouges transportent le dioxygène.", true]] },
      ]),
      PC([
        { titre: "La matière et ses états", qcm: [["Comment appelle-t-on le passage de l'état solide à l'état liquide ?", ["Solidification", "Fusion", "Vaporisation", "Condensation"], 1], ["À quelle température l'eau pure bout-elle (pression normale) ?", ["0 °C", "50 °C", "100 °C", "200 °C"], 2]], vf: [["La glace est de l'eau à l'état solide.", true]] },
        { titre: "Les circuits électriques", qcm: [["Quel appareil mesure l'intensité du courant ?", ["Voltmètre", "Ampèremètre", "Thermomètre", "Balance"], 1]], vf: [["Dans un circuit ouvert, le courant circule.", false]] },
      ]),
    ],
  },
  {
    id: "3e", nom: "3e", cycle: "Post-primaire",
    matieres: [
      HG([
        { titre: "La colonisation et la Haute-Volta", qcm: [["En quelle année la colonie de Haute-Volta a-t-elle été créée ?", ["1919", "1932", "1947", "1960"], 0], ["En quelle année la Haute-Volta a-t-elle été reconstituée après sa dislocation de 1932 ?", ["1940", "1947", "1958", "1966"], 1]], vf: [["La Haute-Volta est devenue indépendante le 5 août 1960.", true]] },
        { titre: "Les ressources du Burkina Faso", qcm: [["Quel produit minier est le premier produit d'exportation du Burkina Faso ?", ["Le pétrole", "L'or", "Le diamant", "L'uranium"], 1]], vf: [["Le coton est une culture de rente importante au Burkina Faso.", true]] },
      ]),
      SVT([
        { titre: "La reproduction humaine", qcm: [["Où se produit habituellement la fécondation ?", ["Dans l'utérus", "Dans la trompe", "Dans l'ovaire", "Dans le vagin"], 1], ["Quelle cellule reproductrice est produite par les testicules ?", ["L'ovule", "Le spermatozoïde", "Le globule rouge", "Le neurone"], 1]], vf: [["Le préservatif protège contre les IST, dont le VIH.", true]] },
        { titre: "L'immunité", qcm: [["Quel moyen prépare l'organisme à lutter contre une maladie ?", ["La vaccination", "Le jeûne", "Le sommeil seul", "Le sucre"], 0]], vf: [["Les antibiotiques sont efficaces contre les virus.", false]] },
      ]),
      PC([
        { titre: "Atomes et ions", qcm: [["Quel est le symbole chimique du fer ?", ["F", "Fe", "Fr", "I"], 1], ["Une solution de pH 3 est :", ["Acide", "Neutre", "Basique", "Salée"], 0]], vf: [["L'atome est électriquement neutre.", true]] },
        { titre: "Forces et poids", qcm: [["Quelle est l'unité de la force ?", ["Le kilogramme", "Le newton", "Le joule", "Le watt"], 1]], vf: [["Le poids et la masse sont la même grandeur.", false]] },
      ]),
    ],
  },
  {
    id: "2nde", nom: "2nde", cycle: "Secondaire",
    matieres: [
      HG([
        { titre: "L'Afrique précoloniale", qcm: [["Quel empire ouest-africain avait pour capitale Gao ?", ["L'empire songhaï", "L'empire du Ghana", "Le royaume du Kongo", "L'empire zoulou"], 0], ["Quel commerce reliait l'Afrique de l'Ouest au Maghreb ?", ["Le commerce transsaharien", "Le commerce triangulaire", "Le commerce baltique", "Le commerce pacifique"], 0]], vf: [["L'empire du Ghana est antérieur à l'empire du Mali.", true]] },
        { titre: "Le climat et l'eau", qcm: [["Quel fleuve traverse l'ouest du Burkina Faso ?", ["Le Mouhoun", "Le Congo", "Le Nil", "Le Zambèze"], 0]], vf: [["La désertification touche le nord du Burkina Faso.", true]] },
      ]),
      SVT([
        { titre: "La cellule", qcm: [["Quelle structure contient l'information génétique ?", ["Le noyau", "La membrane", "La paroi", "La vacuole"], 0], ["Quel organite réalise la photosynthèse ?", ["La mitochondrie", "Le chloroplaste", "Le ribosome", "Le noyau"], 1]], vf: [["La cellule est l'unité de base du vivant.", true]] },
        { titre: "Les écosystèmes", qcm: [["Dans une chaîne alimentaire, la plante est :", ["Un producteur", "Un consommateur", "Un décomposeur", "Un prédateur"], 0]], vf: [["La déforestation favorise la biodiversité.", false]] },
      ]),
      PC([
        { titre: "Mouvement et vitesse", qcm: [["Un véhicule parcourt 120 km en 2 h. Sa vitesse moyenne est :", ["30 km/h", "60 km/h", "120 km/h", "240 km/h"], 1], ["L'unité de vitesse dans le Système international est :", ["km/h", "m/s", "m", "s"], 1]], vf: [["Le mouvement dépend du référentiel choisi.", true]] },
        { titre: "La mole", qcm: [["Quel est le symbole de la quantité de matière ?", ["m", "n", "M", "V"], 1]], vf: [["Une mole contient environ 6,02 × 10²³ entités.", true]] },
      ]),
    ],
  },
  {
    id: "1ere", nom: "1ère", cycle: "Secondaire",
    matieres: [
      HG([
        { titre: "La Première Guerre mondiale", qcm: [["En quelle année commence la Première Guerre mondiale ?", ["1905", "1914", "1918", "1939"], 1], ["Comment appelait-on les soldats africains de l'armée française ?", ["Les tirailleurs sénégalais", "Les cosaques", "Les samouraïs", "Les légionnaires romains"], 0]], vf: [["La révolte de 1915-1916 dans la boucle de la Volta s'opposait au recrutement colonial.", true]] },
        { titre: "L'Union africaine et l'intégration", qcm: [["Où se trouve le siège de l'Union africaine ?", ["Addis-Abeba", "Abuja", "Dakar", "Ouagadougou"], 0]], vf: [["L'Union africaine a remplacé l'OUA en 2002.", true]] },
      ]),
      SVT([
        { titre: "La génétique", qcm: [["Combien de chromosomes possède une cellule humaine normale ?", ["23", "44", "46", "48"], 2], ["Quelle molécule porte l'information génétique ?", ["Le glucose", "L'ADN", "L'amidon", "Le lipide"], 1]], vf: [["Un gène est une portion d'ADN.", true]] },
        { titre: "Le système nerveux", qcm: [["Quelle cellule transmet le message nerveux ?", ["Le neurone", "Le globule blanc", "L'ovule", "La cellule musculaire"], 0]], vf: [["Le réflexe rotulien met en jeu la moelle épinière.", true]] },
      ]),
      PC([
        { titre: "Énergie et travail", qcm: [["Quelle est l'unité de l'énergie ?", ["Le newton", "Le joule", "Le volt", "Le pascal"], 1], ["La puissance P est égale à :", ["E × t", "E / t", "t / E", "E + t"], 1]], vf: [["L'énergie cinétique dépend de la vitesse.", true]] },
        { titre: "Chimie organique", qcm: [["Quel élément est présent dans tous les composés organiques ?", ["Le carbone", "Le fer", "Le sodium", "Le cuivre"], 0]], vf: [["Le méthane a pour formule CH₄.", true]] },
      ]),
    ],
  },
  {
    id: "terminale", nom: "Terminale", cycle: "Secondaire",
    matieres: [
      HG([
        { titre: "Les indépendances africaines", qcm: [["Quel pays d'Afrique subsaharienne obtient son indépendance en 1957 ?", ["Le Ghana", "Le Kenya", "L'Angola", "Le Burkina Faso"], 0], ["Quand la Haute-Volta devient-elle Burkina Faso ?", ["1960", "1966", "1984", "1991"], 2]], vf: [["L'année 1960 est appelée « l'année de l'Afrique ».", true]] },
        { titre: "La mondialisation", qcm: [["Quelle organisation régionale regroupe des États d'Afrique de l'Ouest et utilise le franc CFA ?", ["UEMOA", "UE", "ASEAN", "MERCOSUR"], 0]], vf: [["La guerre froide opposait les États-Unis et l'URSS.", true]] },
      ]),
      SVT([
        { titre: "Hérédité et brassage", qcm: [["Quelle division cellulaire produit les gamètes ?", ["La mitose", "La méiose", "La photosynthèse", "La fécondation"], 1], ["Combien de chromosomes contient un gamète humain ?", ["23", "46", "92", "12"], 0]], vf: [["La méiose favorise la diversité génétique.", true]] },
        { titre: "L'immunologie", qcm: [["Quelles cellules produisent les anticorps ?", ["Les plasmocytes", "Les hématies", "Les plaquettes", "Les neurones"], 0]], vf: [["Le VIH infecte les lymphocytes T4.", true]] },
      ]),
      PC([
        { titre: "Mécanique", qcm: [["La 2e loi de Newton s'écrit :", ["ΣF = m·a", "E = m·c", "P = U·I", "U = R/I"], 0], ["L'accélération de la pesanteur g vaut environ :", ["1 m/s²", "9,8 m/s²", "98 m/s²", "0,98 m/s²"], 1]], vf: [["En chute libre, seul le poids agit sur le corps.", true]] },
        { titre: "Acides et bases", qcm: [["Le pH d'une solution neutre à 25 °C est :", ["0", "5", "7", "14"], 2]], vf: [["Un acide fort se dissocie totalement dans l'eau.", true]] },
      ]),
    ],
  },
];

// Si une matière possède la liste officielle (dossier ./questions), elle REMPLACE entièrement
// les anciennes leçons : on garde seulement les leçons officielles, dans l'ordre de la liste.
function officielle(m: Matiere, ls: BLecon[]): Matiere {
  const lecons: Lecon[] = []; const questions: Question[] = [];
  for (const l of ls) {
    const id = slug(l.titre);
    lecons.push({ id, titre: l.titre });
    for (const [q, options, answer] of l.qcm ?? []) questions.push({ type: "qcm", q, options, answer, lecon: id });
    for (const [q, answer] of l.vf ?? []) questions.push({ type: "vf", q, answer, lecon: id });
  }
  return { ...m, lecons, questions };
}

// Fusionne la banque de questions (HG + SVT, 6e → Terminale) dans les matières existantes.
// Une leçon dont le titre existe déjà reçoit les questions en plus ; sinon elle est ajoutée.
function fusionner(classes: Classe[], nouvelle: Nouvelle): Classe[] {
  return classes.map((c) => ({
    ...c,
    matieres: c.matieres.map((m) => {
      const off = nouvelle[c.id]?.[m.id];
      if (off?.length) return officielle(m, off);
      const extra = BANQUE[c.id]?.[m.id];
      if (!extra?.length) return m;
      const lecons = [...m.lecons]; const questions = [...m.questions];
      for (const l of extra) {
        const id = slug(l.titre);
        if (!lecons.some((x) => x.id === id)) lecons.push({ id, titre: l.titre });
        for (const [q, options, answer] of l.qcm ?? []) questions.push({ type: "qcm", q, options, answer, lecon: id });
        for (const [q, answer] of l.vf ?? []) questions.push({ type: "vf", q, answer, lecon: id });
      }
      return { ...m, lecons, questions };
    }),
  }));
}

// Ajoute les matières présentes dans ./questions mais absentes de BASE (ex. Maths en 3e).
const INFOS: Record<string, [string, string]> = {
  "histoire-geographie": ["Histoire-Géographie", "🌍"], svt: ["SVT", "🌱"],
  "physique-chimie": ["Physique-Chimie", "⚗️"], mathematiques: ["Mathématiques", "📐"],
  philosophie: ["Philosophie", "🤔"],
  anglais: ["Anglais", "🇬🇧"],
};
function completer(classes: Classe[], nouvelle: Nouvelle): Classe[] {
  return classes.map((c) => {
    const manq = Object.keys(nouvelle[c.id] ?? {}).filter((id) => !c.matieres.some((m) => m.id === id) && INFOS[id]);
    return { ...c, matieres: [...c.matieres, ...manq.map((id) => ({ id, nom: INFOS[id]![0], emoji: INFOS[id]![1], lecons: [], questions: [] }))] };
  });
}

/** Contenu complet avec toutes les questions (téléchargé seulement quand on en a besoin). */
export async function construireComplet(classeId?: string): Promise<Classe[]> {
  const nouvelle = await chargerNouvelle(classeId);
  const base = classeId ? BASE.filter((c) => c.id === classeId) : BASE;
  return fusionner(completer(base, nouvelle), nouvelle);
}

/** Contenu intégré à l'application : au démarrage, seulement les titres et le nombre de questions. */
export const CLASSES_INTEGREES: Classe[] = BASE.map((c) => ({
  ...c,
  matieres: (SOMMAIRE[c.id] ?? []).map((m) => ({
    id: m.id, nom: m.nom, emoji: m.emoji, questions: [] as Question[],
    lecons: m.lecons.map(([id, titre, nb]) => ({ id, titre, nb })),
  })),
}));

const chargements = new Map<string, Promise<void>>();
/** Ajoute les questions d'une classe au contenu intégré. */
export function chargerClasseIntegree(classeId: string): Promise<void> {
  let p = chargements.get(classeId);
  if (!p) {
    p = construireComplet(classeId).then((complet) => {
      const cible = CLASSES_INTEGREES.find((c) => c.id === classeId);
      if (cible && complet[0]) cible.matieres = complet[0].matieres;
    });
    p.catch(() => chargements.delete(classeId)); // sans réseau : on réessaiera
    chargements.set(classeId, p);
  }
  return p;
}
export const chargerTout = async () => { await Promise.all(CLASSES_INTEGREES.map((c) => chargerClasseIntegree(c.id))); };
export const nbQuestions = (m: Matiere) => m.questions.length || m.lecons.reduce((n, l) => n + (l.nb ?? 0), 0);
export const nbQuestionsLecon = (m: Matiere, l: Lecon) => (m.questions.length ? m.questions.filter((q) => q.lecon === l.id).length : (l.nb ?? 0));

/** Contenu courant : remplacé par celui de la base de données dès qu'il est chargé. */
export let CLASSES: Classe[] = CLASSES_INTEGREES;
const ecouteurs = new Set<() => void>();
export function setClasses(c: Classe[]) { CLASSES = c; ecouteurs.forEach((l) => l()); }
export function onClasses(l: () => void) { ecouteurs.add(l); return () => { ecouteurs.delete(l); }; }

export const getClasse = (id: string) => CLASSES.find((c) => c.id === id);
export const getMatiere = (c: string, m: string) => getClasse(c)?.matieres.find((x) => x.id === m);
export const totalQuestions = () => CLASSES.reduce((n, c) => n + c.matieres.reduce((k, m) => k + nbQuestions(m), 0), 0);

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j]!, r[i]!]; }
  return r;
}
