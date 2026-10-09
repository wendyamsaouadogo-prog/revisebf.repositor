import { useEffect, useState } from "react";
import { Music, VolumeX } from "lucide-react";
import { basculerMusique, musiqueActive, onMusique } from "@/lib/audio";

export function MusicToggle() {
  const [on, setOn] = useState(true);
  useEffect(() => { setOn(musiqueActive()); return onMusique(() => setOn(musiqueActive())); }, []);
  return (
    <button
      data-guide="musique"
      onClick={basculerMusique}
      aria-label={on ? "Couper la musique" : "Activer la musique"}
      aria-pressed={on}
      className={on ? "pill pill-on flex items-center gap-1.5 !px-3 !py-1.5 text-xs" : "pill flex items-center gap-1.5 !px-3 !py-1.5 text-xs"}
    >
      {on ? <Music className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      <span className="hidden sm:inline">{on ? "Musique" : "Muet"}</span>
    </button>
  );
}
