/**
 * Fond du héros : rayons de lumière dorée en SVG inline.
 * Aucun fichier image : rendu garanti dans tous les environnements.
 */
export function HeroGlow() {
  const rays = Array.from({ length: 14 }).map((_, i) => {
    const angle = -90 + (i - 6.5) * 13; // éventail centré vers le haut
    const rad = (angle * Math.PI) / 180;
    const x2 = 600 + Math.cos(rad) * 900;
    const y2 = 40 + Math.sin(rad) * 900;
    return { x2, y2, opacity: 0.05 + ((i % 3) + 1) * 0.02 };
  });

  return (
    <svg
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <radialGradient id="hero-sun" cx="50%" cy="0%" r="75%">
          <stop offset="0%" stopColor="#f6d98a" stopOpacity="0.5" />
          <stop offset="45%" stopColor="#c9962e" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#c9962e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4d78e" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#f4d78e" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hero-scroll" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8d9b5" />
          <stop offset="100%" stopColor="#b99f6b" />
        </linearGradient>
      </defs>

      <rect width="1200" height="600" fill="url(#hero-sun)" />
      {rays.map((ray, i) => (
        <polygon
          key={i}
          points={`600,40 ${ray.x2 - 40},${ray.y2} ${ray.x2 + 40},${ray.y2}`}
          fill="url(#hero-ray)"
          opacity={ray.opacity}
        />
      ))}

      {/* parchemin ouvert stylisé en bas */}
      <g opacity="0.5" transform="translate(600 520)">
        <path
          d="M-190 0 Q-190 -28 -160 -28 L-30 -28 Q0 -28 0 0 Q0 -28 30 -28 L160 -28 Q190 -28 190 0 L190 26 Q190 54 160 54 L30 54 Q0 54 0 26 Q0 54 -30 54 L-160 54 Q-190 54 -190 26 Z"
          fill="url(#hero-scroll)"
          opacity="0.35"
        />
        <line x1="0" y1="-24" x2="0" y2="50" stroke="#8a6f3d" strokeWidth="2" opacity="0.5" />
      </g>

      {/* poussière d'or */}
      {Array.from({ length: 40 }).map((_, i) => {
        const cx = (i * 197) % 1200;
        const cy = 60 + ((i * 137) % 480);
        const r = 1 + ((i * 7) % 3);
        return <circle key={i} cx={cx} cy={cy} r={r} fill="#f4d78e" opacity="0.25" />;
      })}
    </svg>
  );
}
