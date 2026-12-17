import { getClasse } from "@/data/curriculum";

export const MATIERES = ["Français", "Anglais", "Allemand", "Espagnol", "Arabe", "Latin", "Mathématiques", "Physique-Chimie", "SVT", "Histoire-Géographie", "Philosophie", "Économie", "Comptabilité", "Droit", "Informatique", "Éducation civique", "EPS"];

export const nomMatiere = (id: string, classe: string) => getClasse(classe)?.matieres.find((m) => m.id === id)?.nom ?? id;

/** Ce que l'on enregistre pour une matière tapée à la main (identifiant officiel si elle existe). */
export function idMatiere(saisie: string, classe: string): string {
  const t = saisie.trim();
  const egal = (a: string) => a.localeCompare(t, "fr", { sensitivity: "base" }) === 0;
  return getClasse(classe)?.matieres.find((m) => egal(m.nom))?.id ?? MATIERES.find(egal) ?? t;
}
