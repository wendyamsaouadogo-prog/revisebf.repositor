import { useRef, useState } from "react";

/** Piège à robots : un champ invisible et un délai minimum avant l'envoi. */
export function useAntiSpam() {
  const [piege, setPiege] = useState("");
  const ouvert = useRef(Date.now());
  const champ = (
    <input type="text" name="site_web" tabIndex={-1} autoComplete="off" aria-hidden="true" value={piege} onChange={(e) => setPiege(e.target.value)} className="absolute -left-[9999px] h-px w-px opacity-0" />
  );
  return { champ, suspect: () => piege !== "" || Date.now() - ouvert.current < 1500 };
}
