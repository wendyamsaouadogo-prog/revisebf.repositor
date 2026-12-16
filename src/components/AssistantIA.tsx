import { useId } from "react";

/** Assistant IA ReviseBF : petit robot turquoise en 3D, casque audio sur les oreilles, pour illustrer l'IA. */
export function AssistantIA({ className = "h-28 w-28", anime = true, titre = "IA ReviseBF, ton assistant" }: { className?: string; anime?: boolean; titre?: string }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (n: string) => `${n}${u}`;
  return (
    <svg viewBox="0 0 220 240" role="img" aria-label={titre} className={`${className} ${anime ? "assistant-flotte" : ""}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={id("corps")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5eead4" /><stop offset="0.55" stopColor="#14b8a6" /><stop offset="1" stopColor="#115e59" /></linearGradient>
        <radialGradient id={id("tete")} cx="0.3" cy="0.22" r="0.95"><stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor="#e3faf6" /><stop offset="1" stopColor="#9fd8cf" /></radialGradient>
        <linearGradient id={id("visiere")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#134e5e" /><stop offset="1" stopColor="#06222b" /></linearGradient>
        <radialGradient id={id("oeil")} cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor="#ecfeff" /><stop offset="0.45" stopColor="#22d3ee" /><stop offset="1" stopColor="#0e7490" /></radialGradient>
        <linearGradient id={id("or")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fde68a" /><stop offset="0.5" stopColor="#f59e0b" /><stop offset="1" stopColor="#b45309" /></linearGradient>
        <radialGradient id={id("sol")} cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#000" stopOpacity="0.28" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <filter id={id("lueur")} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>

      <ellipse cx="110" cy="228" rx="66" ry="9" fill={`url(#${id("sol")})`} />

      {/* bras */}
      <rect x="40" y="158" width="26" height="46" rx="13" fill={`url(#${id("corps")})`} />
      <circle cx="53" cy="206" r="11" fill={`url(#${id("tete")})`} />
      <g transform="rotate(-28 164 162)">
        <rect x="152" y="158" width="26" height="46" rx="13" fill={`url(#${id("corps")})`} />
        <circle cx="165" cy="206" r="11" fill={`url(#${id("tete")})`} />
      </g>

      {/* corps */}
      <rect x="98" y="138" width="24" height="16" rx="6" fill="#115e59" />
      <rect x="60" y="148" width="100" height="72" rx="32" fill={`url(#${id("corps")})`} />
      <rect x="70" y="153" width="42" height="9" rx="4.5" fill="#fff" opacity="0.28" />
      <circle cx="110" cy="186" r="15" fill="#06222b" />
      <circle cx="110" cy="186" r="9.5" fill={`url(#${id("or")})`} filter={`url(#${id("lueur")})`} />
      <circle cx="107" cy="183" r="2.6" fill="#fff" opacity="0.85" />

      <g className="robot-tete">
      {/* antenne */}
      <line x1="110" y1="46" x2="110" y2="24" stroke="#0f766e" strokeWidth="5" strokeLinecap="round" />
      <circle cx="110" cy="17" r="9.5" fill={`url(#${id("or")})`} filter={`url(#${id("lueur")})`} />
      <circle cx="106.5" cy="13.5" r="3" fill="#fff" opacity="0.8" />

      {/* tête */}
      <rect x="38" y="44" width="144" height="106" rx="48" fill={`url(#${id("tete")})`} stroke="#0d9488" strokeOpacity="0.3" strokeWidth="2" />
      <ellipse cx="84" cy="58" rx="30" ry="7" fill="#fff" opacity="0.75" transform="rotate(-14 84 58)" />
      <rect x="56" y="70" width="108" height="60" rx="30" fill={`url(#${id("visiere")})`} />
      <ellipse cx="92" cy="80" rx="26" ry="4.5" fill="#fff" opacity="0.16" transform="rotate(-8 92 80)" />
      <g className="robot-yeux">
      <ellipse cx="88" cy="100" rx="11" ry="14" fill={`url(#${id("oeil")})`} filter={`url(#${id("lueur")})`} />
      <ellipse cx="132" cy="100" rx="11" ry="14" fill={`url(#${id("oeil")})`} filter={`url(#${id("lueur")})`} />
      <circle cx="84.5" cy="94" r="3.6" fill="#fff" />
      <circle cx="128.5" cy="94" r="3.6" fill="#fff" />
      </g>
      <path d="M99 118 Q110 127 121 118" fill="none" stroke="#67e8f9" strokeWidth="3.2" strokeLinecap="round" />

      {/* casque audio */}
      <path d="M44 98 C44 22 176 22 176 98" fill="none" stroke={`url(#${id("or")})`} strokeWidth="10" strokeLinecap="round" />
      <path d="M50 92 C52 34 168 34 170 92" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="20" y="78" width="32" height="56" rx="16" fill={`url(#${id("or")})`} />
      <rect x="29" y="87" width="15" height="38" rx="8" fill="#78350f" opacity="0.55" />
      <rect x="24" y="82" width="9" height="20" rx="4.5" fill="#fff" opacity="0.4" />
      <rect x="168" y="78" width="32" height="56" rx="16" fill={`url(#${id("or")})`} />
      <rect x="176" y="87" width="15" height="38" rx="8" fill="#78350f" opacity="0.55" />
      <rect x="172" y="82" width="9" height="20" rx="4.5" fill="#fff" opacity="0.4" />
      {/* micro */}
      <path d="M34 132 C36 158 66 158 90 144" fill="none" stroke="#115e59" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="93" cy="143" r="7.5" fill="#06222b" />
      <circle cx="91" cy="141" r="2.2" fill="#fff" opacity="0.7" />

      </g>

      {/* étincelles */}
      <path d="M196 38 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#fbbf24" />
      <path d="M14 52 l2 5.5 5.5 2 -5.5 2 -2 5.5 -2 -5.5 -5.5 -2 5.5 -2z" fill="#fde68a" />
    </svg>
  );
}
