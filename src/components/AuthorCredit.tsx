import { AUTHOR } from "@/lib/constants";
import { BrandMark } from "./Brand";

/** Signature discrète utilisée dans les pieds de page (jeu, administration, accueil). */
export function AuthorLine({ className = "" }: { className?: string }) {
  return (
    <p
      className={`text-[0.62rem] uppercase tracking-[0.18em] text-gold-200/45 ${className}`}
    >
      Auteur ·{" "}
      <span className="font-bold text-gold-200/80">{AUTHOR.fullName}</span>
    </p>
  );
}

/** Bloc « L'auteur » complet pour la page d'accueil. */
export function AuthorCard() {
  return (
    <section id="auteur" className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8">
      <div className="panel panel-gold relative overflow-hidden rounded-3xl p-6 sm:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-gold-400/15 blur-3xl"
        />
        <div className="relative flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:text-left">
          <div className="relative shrink-0">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-gold-400/45 bg-gradient-to-br from-gold-300/30 via-royal-700/50 to-night-950/80 font-display text-3xl text-gold-100 glow-gold">
              {AUTHOR.initials}
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border border-gold-400/40 bg-night-950">
              <BrandMark size={24} />
            </span>
          </div>

          <div className="flex-1">
            <span className="chip">L&apos;auteur</span>
            <h2 className="mt-3 font-display text-2xl text-gold-100 sm:text-3xl">
              {AUTHOR.fullName}
            </h2>
            <p className="mt-1 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-gold-300/80">
              {AUTHOR.role}
            </p>
            <p className="mt-3 max-w-2xl text-xs leading-relaxed text-gold-100/70 sm:text-sm">
              Conception du jeu, du règlement des douze essais et de la banque de
              questions bibliques — pour la gloire de Dieu et l&apos;édification de
              son peuple.
            </p>
            <p className="mt-3 font-display text-sm text-gold-200/80">
              {AUTHOR.verse}
            </p>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-gold-400/20 bg-night-950/50 px-5 py-4 text-center sm:w-52">
            <p className="text-[0.55rem] font-bold uppercase tracking-[0.16em] text-gold-200/55">
              Édition
            </p>
            <p className="mt-1 font-display text-lg text-gold-100">
              Vino-Esvi {new Date().getFullYear()}
            </p>
            <p className="mt-1 text-[0.6rem] leading-relaxed text-gold-100/50">
              Vie Nouvelle
              <br />
              Espérance Vivante
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
