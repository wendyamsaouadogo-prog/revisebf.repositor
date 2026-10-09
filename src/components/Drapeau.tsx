export function Drapeau({ className = "" }: { className?: string }) {
  // Drapeau officiel du Burkina Faso : rouge en haut, vert en bas, étoile jaune à cinq branches au centre (ratio 2:3).
  return (
    <svg viewBox="0 0 30 20" className={`drapeau ${className}`} role="img" aria-label="Drapeau du Burkina Faso">
      <defs>
        <linearGradient id="bf-reflet" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0.12" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.15" />
        </linearGradient>
        <clipPath id="bf-clip"><rect width="30" height="20" rx="2.5" /></clipPath>
      </defs>
      <g clipPath="url(#bf-clip)">
        <rect width="30" height="10" fill="#EF2B2D" />
        <rect y="10" width="30" height="10" fill="#009E49" />
        <polygon fill="#FCD116"
          points="15,5 16.18,8.38 19.76,8.45 16.9,10.62 17.94,14.05 15,12 12.06,14.05 13.1,10.62 10.24,8.45 13.82,8.38" />
        <rect width="30" height="20" fill="url(#bf-reflet)" />
      </g>
      <rect width="29.4" height="19.4" x="0.3" y="0.3" rx="2.3" fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="0.6" />
    </svg>
  );
}
