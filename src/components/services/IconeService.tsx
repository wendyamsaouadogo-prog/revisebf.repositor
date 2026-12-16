import { BookOpen, GraduationCap, School, type LucideIcon } from "lucide-react";
import type { TypeService } from "@/lib/services";

/** Icônes sobres des types de services (à la place des emojis). */
export const ICONES_SERVICE: Record<TypeService, LucideIcon> = {
  tuteur: GraduationCap,
  librairie: BookOpen,
  cours_appui: School,
};

export function IconeService({ type, className = "h-5 w-5" }: { type: string; className?: string }) {
  const Icone = ICONES_SERVICE[type as TypeService] ?? GraduationCap;
  return <Icone className={className} aria-hidden />;
}

/** Pastille carrée qui contient l'icône. */
export function PastilleService({ type, grand = false }: { type: string; grand?: boolean }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-xl bg-primary/10 text-primary ${grand ? "h-12 w-12" : "h-11 w-11"}`}>
      <IconeService type={type} className={grand ? "h-6 w-6" : "h-5 w-5"} />
    </span>
  );
}
