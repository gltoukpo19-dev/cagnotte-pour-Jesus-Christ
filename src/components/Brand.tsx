import Link from "next/link";

/** Icône SVG de secours (petites tailles, favicon). */
export function BrandMark({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Sceau Vino-Esvi"
      className="shrink-0 drop-shadow-[0_0_18px_rgba(237,192,99,0.45)]"
    >
      <defs>
        <linearGradient id="vino-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fdf7e5" />
          <stop offset="45%" stopColor="#f4d78e" />
          <stop offset="100%" stopColor="#b47f22" />
        </linearGradient>
        <radialGradient id="vino-core" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#3b1f78" />
          <stop offset="100%" stopColor="#0a0524" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#vino-core)" stroke="url(#vino-gold)" strokeWidth="1.6" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="url(#vino-gold)" strokeWidth="0.7" opacity="0.55" />
      <path
        d="M32 12c1.6 5.4 4.6 8.4 10 10-5.4 1.6-8.4 4.6-10 10-1.6-5.4-4.6-8.4-10-10 5.4-1.6 8.4-4.6 10-10z"
        fill="url(#vino-gold)"
      />
      <path d="M32 35v16" stroke="url(#vino-gold)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M24 42h16" stroke="url(#vino-gold)" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="32" cy="27" r="1.8" fill="#fdf7e5" />
    </svg>
  );
}

/** Logo officiel Vino-Esvi (chapelet, croix, « 1 Pierre 1:3 »). */
export function LogoImage({
  size = 48,
  rounded = true,
}: {
  size?: number;
  rounded?: boolean;
}) {
  // <img> direct (et non next/image) : le logo étant statique dans /public,
  // il se charge sans passer par l'optimiseur /_next/image.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/logo-vino-esvi.png"
      alt="Logo Vino-Esvi — chapelet et croix, 1 Pierre 1:3"
      width={size}
      height={size}
      className={`shrink-0 object-cover ${
        rounded ? "rounded-full ring-1 ring-gold-400/40" : ""
      } drop-shadow-[0_0_16px_rgba(237,192,99,0.35)]`}
      style={{ width: size, height: size }}
    />
  );
}

export function Brand({
  subtitle = "Vie Nouvelle Espérance Vivante",
  href = "/",
  compact = false,
}: {
  subtitle?: string;
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link href={href} className="group inline-flex items-center gap-3">
      <LogoImage size={compact ? 40 : 52} />
      <span className="leading-tight">
        <span className="block font-display text-lg font-semibold tracking-[0.22em] text-gold-200 group-hover:text-gold-100 sm:text-xl">
          VINO-ESVI
        </span>
        {!compact && (
          <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-gold-200/55">
            {subtitle} · 1 Pierre 1:3
          </span>
        )}
      </span>
    </Link>
  );
}
