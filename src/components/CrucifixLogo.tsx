/**
 * Logo Vino-Esvi : médaillon au crucifix, dessiné en SVG inline.
 * Aucun fichier externe : le logo s'affiche dans tous les environnements,
 * même si le dossier /public n'est pas servi.
 */
export function CrucifixLogo({
  size = 48,
  rounded = true,
}: {
  size?: number;
  rounded?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      role="img"
      aria-label="Crucifix Vino-Esvi — 1 Pierre 1:3"
      className={`shrink-0 ${rounded ? "rounded-full" : ""} drop-shadow-[0_0_16px_rgba(233,196,106,0.45)]`}
      style={{ width: size, height: size }}
    >
      <defs>
        <radialGradient id="vino-medal" cx="50%" cy="36%" r="78%">
          <stop offset="0%" stopColor="#2a1650" />
          <stop offset="100%" stopColor="#070318" />
        </radialGradient>
        <linearGradient id="vino-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fdf3d0" />
          <stop offset="45%" stopColor="#e9c46a" />
          <stop offset="100%" stopColor="#9a6b1f" />
        </linearGradient>
        <linearGradient id="vino-bronze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3dda6" />
          <stop offset="100%" stopColor="#b98a3e" />
        </linearGradient>
        <radialGradient id="vino-halo" cx="50%" cy="46%" r="46%">
          <stop offset="0%" stopColor="#f6d98a" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#f6d98a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* médaillon */}
      <circle
        cx="48"
        cy="48"
        r="46"
        fill="url(#vino-medal)"
        stroke="url(#vino-gold)"
        strokeWidth="2"
      />
      <circle cx="48" cy="48" r="40.5" fill="none" stroke="#e9c46a" strokeOpacity="0.35" strokeWidth="1" />
      <circle cx="48" cy="46" r="31" fill="url(#vino-halo)" />

      {/* croix */}
      <rect x="44.5" y="11" width="7" height="72" rx="2" fill="url(#vino-gold)" />
      <rect x="25" y="29.5" width="46" height="6.5" rx="2" fill="url(#vino-gold)" />

      {/* titulus INRI */}
      <rect x="41" y="14.5" width="14" height="7" rx="1" fill="#f6e7c1" stroke="#9a6b1f" strokeWidth="0.6" />
      <text
        x="48"
        y="20.2"
        textAnchor="middle"
        fontSize="5"
        fontFamily="Georgia, serif"
        fontWeight="bold"
        fill="#5a3c10"
      >
        INRI
      </text>

      {/* corpus */}
      <g fill="url(#vino-bronze)" stroke="#7a5518" strokeWidth="0.5">
        {/* tête + couronne d'épines */}
        <circle cx="48" cy="27.5" r="4" />
        <circle cx="48" cy="25.8" r="5" fill="none" stroke="#8a6a2a" strokeWidth="1.4" strokeDasharray="1.2 1.6" />
        {/* torse */}
        <path d="M43.5 32 Q48 29.5 52.5 32 L51 46 Q48 49.5 45 46 Z" />
        {/* bras le long du patibulum */}
        <path d="M28 33.5 Q48 30.8 68 33.5 L68 36.6 Q48 34.2 28 36.6 Z" />
        <circle cx="28" cy="35" r="2.3" />
        <circle cx="68" cy="35" r="2.3" />
        {/* périzôme */}
        <path d="M44 45 L52 45 L48 53.5 Z" />
        {/* jambes */}
        <path d="M45.5 50 L43.8 66 L46.4 66 L48 55 L49.6 66 L52.2 66 L50.5 50 Q48 52.2 45.5 50 Z" />
      </g>

      {/* petits rayons autour du médaillon */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x1 = 48 + Math.cos(angle) * 41;
        const y1 = 48 + Math.sin(angle) * 41;
        const x2 = 48 + Math.cos(angle) * 45.5;
        const y2 = 48 + Math.sin(angle) * 45.5;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#e9c46a"
            strokeOpacity="0.55"
            strokeWidth="1"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}
