import Image from "next/image";
import Link from "next/link";
import { Brand, LogoImage } from "@/components/Brand";
import { AuthorCard } from "@/components/AuthorCredit";
import { JoinForm } from "@/components/home/JoinForm";
import { AUTHOR, RULES, TRIBE_NAMES, type AmountGroup } from "@/lib/constants";
import { getConfiguredGroups } from "@/lib/game-engine";

const steps = [
  {
    title: "1. Votre lien",
    text: "L'administrateur enregistre votre nom, prénom et numéro WhatsApp. Vous recevez un lien personnel valable 12 parties.",
  },
  {
    title: "2. Votre choix",
    text: "Avant de commencer, vous choisissez votre groupe : 25 000, 50 000, 75 000 ou 100 000 FCFA pour la gloire de Dieu.",
  },
  {
    title: "3. Vos questions",
    text: "25, 50, 75 ou 100 questions de profonde réflexion, de la Genèse à l'Apocalypse. 25 secondes par question.",
  },
  {
    title: "4. Chaque réponse",
    text: "Bonne réponse : la cagnotte reste stable (le montant initial ne peut pas augmenter). Mauvaise réponse : −1 000 F, et 5 questions d'encouragement sont ajoutées.",
  },
  {
    title: "5. La grâce",
    text: "Aux essais 10 à 12 uniquement, 7 bonnes réponses successives ouvrent 2 grâces : deux erreurs sans perdre un franc. Vous êtes informé à chaque étape.",
  },
  {
    title: "6. La pause",
    text: "Toutes les 5 questions, le jeu vous propose une pause de 30 minutes maximum, chronométrée automatiquement.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Combien puis-je remporter pour Jésus Christ ?",
  applicationCategory: "Game",
  operatingSystem: "Android, iOS, Windows, macOS, Linux",
  inLanguage: "fr",
  author: {
    "@type": "Person",
    name: "Guy Landry Toukpo",
  },
  creator: {
    "@type": "Person",
    name: "Guy Landry Toukpo",
  },
  publisher: {
    "@type": "Organization",
    name: "Vino-Esvi — Vie Nouvelle Espérance Vivante",
  },
  description:
    "Jeu biblique Vino-Esvi : 12 essais comme les 12 tribus d'Israël et des questions de profonde réflexion de la Genèse à l'Apocalypse.",
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Groupes de montants configurés par l'administrateur (prochaine campagne).
  const groups = await getConfiguredGroups();
  return (
    <div className="relative overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Brand />
        <div className="hidden items-center gap-3 sm:flex">
          <span className="chip">12 essais · 12 tribus</span>
          <a href="#groupes" className="btn-ghost">
            Voir les groupes
          </a>
          <a href="#auteur" className="btn-ghost">
            L&apos;auteur
          </a>
        </div>
      </header>

      {/* HERO */}
      <section className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-4 sm:px-8">
        <div className="panel panel-gold relative overflow-hidden">
          <Image
            src="/images/hero-glory.jpg"
            alt="Lumière dorée de la gloire de Dieu sur un parchemin ancien"
            width={1600}
            height={900}
            priority
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-night-950 via-night-950/85 to-night-900/40" />
          <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[1.15fr_0.85fr] lg:p-14">
            <div className="animate-fade-up">
              <div className="animate-float">
                <LogoImage size={92} />
              </div>
              <div className="mt-4">
                <span className="chip">Jeu biblique Vino-Esvi</span>
              </div>
              <h1 className="mt-5 font-display text-3xl leading-[1.1] font-semibold text-gold-100 glow-gold sm:text-5xl lg:text-[3.4rem]">
                Combien puis-je remporter
                <span className="mt-2 block gold-text">pour Jésus Christ ?</span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-gold-100/80 sm:text-base">
                Un parcours de foi et de connaissance des Écritures. Des questions
                authentiques, des images à identifier et des versets à reconnaître,
                de la Genèse à l&apos;Apocalypse — pour la gloire de Dieu.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href="#entrer" className="btn-gold">
                  J&apos;ai reçu mon lien
                </a>
                <Link href="/play/demo-vino-esvi-2026" className="btn-ghost">
                  Tester un accès de démonstration
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-3 gap-3 text-center">
                {[
                  { value: "25 s", label: "par question" },
                  { value: "12", label: "essais maximum" },
                  { value: "7", label: "bonnes réponses = grâce" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-gold-400/20 bg-night-950/45 px-2 py-3"
                  >
                    <p className="font-display text-xl text-gold-200 sm:text-2xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-gold-200/60">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div
              id="entrer"
              className="panel animate-rise self-start rounded-3xl p-5 sm:p-6"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 text-lg">
                  🔑
                </span>
                <div>
                  <h2 className="font-display text-lg text-gold-100">
                    Ouvrir mon lien de jeu
                  </h2>
                  <p className="text-xs text-gold-200/60">
                    Le lien vous est transmis par WhatsApp
                  </p>
                </div>
              </div>
              <div className="divider-gold my-5" />
              <JoinForm />
              <div className="mt-5 rounded-xl border border-gold-400/15 bg-night-900/60 p-3">
                <p className="text-[0.7rem] leading-relaxed text-gold-200/70">
                  <strong className="text-gold-200">Important :</strong> les
                  participants ne peuvent entrer que par le lien personnel fourni
                  par l&apos;administrateur. Ce lien ouvre 12 parties et ne se
                  partage pas.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GROUPES */}
      <section id="groupes" className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8">
        <div className="mb-8 text-center">
          <span className="chip">Avant de commencer à jouer. Fais ton choix</span>
          <h2 className="mt-4 font-display text-2xl text-gold-100 sm:text-4xl">
            Quatre colonnes, quatre couronnes
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-gold-100/70">
            Le montant choisi est la cagnotte de départ pour la gloire de Dieu :
            elle reste <strong className="text-gold-200">stable</strong> tant que
            vous répondez juste, et ne peut que{" "}
            <strong className="text-rose-200">diminuer</strong> (−1 000 FCFA par
            erreur, sauf grâce).
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {groups.map((group: AmountGroup, index: number) => (
            <article
              key={group.amount}
              className={`panel relative overflow-hidden rounded-3xl ring-1 ${group.ring} animate-fade-up`}
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div
                className={`bg-gradient-to-br ${group.gradient} px-5 py-6 text-white`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl" aria-hidden="true">
                    {group.emoji}
                  </span>
                  <span className="rounded-full bg-black/25 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.15em]">
                    {group.total} questions ({group.questions} + 5 bonus)
                  </span>
                </div>
                <p className="mt-5 font-display text-3xl leading-none">
                  {group.short}
                </p>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">
                  FCFA pour Jésus
                </p>
                <h3 className="mt-4 text-sm font-bold text-white/95">
                  {group.title}
                </h3>
              </div>
              <div className="space-y-3 px-5 py-5">
                <p className="text-xs leading-relaxed text-gold-100/70">
                  {group.verse}
                </p>
                <div className="hline" />
                <ul className="space-y-1.5 text-[0.72rem] text-gold-100/65">
                  <li className="flex items-center gap-2">
                    <span className="text-gold-300">✦</span> Cagnotte initiale :{" "}
                    {group.label} (stable ou en baisse, jamais augmentée)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-gold-300">✦</span> 3 essais maximum dans
                    ce groupe (une 4ᵉ tentative propose de changer de montant)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-gold-300">✦</span> 5 questions bonus
                    incluses dans la partie
                  </li>
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* DEROULEMENT */}
      <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8">
        <div className="panel overflow-hidden p-6 sm:p-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="chip">Le déroulement</span>
              <h2 className="mt-4 font-display text-2xl text-gold-100 sm:text-3xl">
                Une partie, six étapes de vérité
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-gold-100/60">
              Règles appliquées automatiquement par le jeu, sans tricherie
              possible : chronomètre, essais, grâces et pauses sont enregistrés
              côté serveur.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.title}
                className="rounded-2xl border border-gold-400/15 bg-night-950/45 p-5 transition hover:border-gold-400/35 hover:bg-night-900/60"
              >
                <h3 className="font-display text-base text-gold-200">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-gold-100/70">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRIBUS */}
      <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="panel relative overflow-hidden p-6 sm:p-9">
            <span className="chip">12 essais</span>
            <h2 className="mt-4 font-display text-2xl text-gold-100 sm:text-3xl">
              Les douze tribus d&apos;Israël
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gold-100/75">
              Chaque participant dispose de{" "}
              <strong className="text-gold-200">{RULES.maxAttempts} essais</strong>,
              comme les douze tribus. Une fois les 12 essais épuisés, le joueur est
              refusé et doit attendre{" "}
              <strong className="text-gold-200">
                {RULES.waitDaysAfterFailure} jours
              </strong>{" "}
              avant de recommencer — sauf nouvelle campagne fixée par
              l&apos;administrateur.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {TRIBE_NAMES.map((tribe, index) => (
                <div
                  key={tribe}
                  className="rounded-xl border border-gold-400/15 bg-gradient-to-br from-royal-700/40 to-night-950/60 px-2 py-2 text-center"
                >
                  <p className="font-display text-[0.7rem] text-gold-300">
                    {index + 1}
                  </p>
                  <p className="text-[0.66rem] font-semibold text-gold-100/70">
                    {tribe}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-ember-500/30 bg-ember-600/10 p-4">
              <p className="text-xs leading-relaxed text-gold-100/80">
                <strong className="text-gold-200">Pause :</strong> après chaque
                série de 5 questions, le jeu vous propose de continuer ou de faire
                une pause de 30 minutes. Si vous ne revenez pas avant la fin du
                chrono, la partie est fermée et comptée comme épuisée.
              </p>
            </div>
          </div>

          <div className="panel relative flex flex-col justify-between overflow-hidden p-6 sm:p-9">
            <div>
              <span className="chip">Vie nouvelle · Espérance vivante</span>
              <blockquote className="mt-5 font-display text-xl leading-relaxed text-gold-100 sm:text-2xl">
                « Béni soit Dieu, le Père de notre Seigneur Jésus-Christ ! »
                <footer className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-300/70">
                  1 Pierre 1:3 — devise du jeu
                </footer>
              </blockquote>
              <div className="divider-gold my-6" />
              <ul className="space-y-3 text-sm text-gold-100/75">
                <li className="flex gap-3">
                  <span className="text-gold-300">✦</span> Des questions jamais
                  posées : réflexion profonde, textes à identifier, images
                  symboliques (sans personnage).
                </li>
                <li className="flex gap-3">
                  <span className="text-gold-300">✦</span> Les mêmes questions ne
                  reviennent plus, même lors de nouveaux essais.
                </li>
                <li className="flex gap-3">
                  <span className="text-gold-300">✦</span> Plus vous faites
                  d&apos;erreurs, plus le jeu ajoute 5 questions d&apos;encouragement.
                </li>
              </ul>
            </div>
            <div className="mt-7 rounded-2xl bg-gradient-to-r from-gold-400/15 via-royal-600/25 to-ember-500/20 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-200/80">
                Téléphone Android · Tablette · Ordinateur
              </p>
              <p className="mt-1 text-xs text-gold-100/70">
                Le jeu s&apos;adapte automatiquement à votre écran et fonctionne
                dans le navigateur, sans installation.
              </p>
            </div>
          </div>
        </div>
      </section>

      <AuthorCard />

      <footer className="mx-auto w-full max-w-7xl px-5 pb-10 pt-6 sm:px-8">
        <div className="divider-gold mb-6" />
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <Brand compact subtitle="Vino-Esvi" />
          <p className="max-w-xl text-[0.7rem] leading-relaxed text-gold-100/45">
            Jeu Vino-Esvi — Vie Nouvelle, Espérance Vivante. Les liens de jeu sont
            délivrés exclusivement par l&apos;administrateur. Toute reproduction
            des questions à des fins commerciales est interdite.
          </p>
        </div>
        <div className="mt-5 flex flex-col items-center justify-between gap-2 border-t border-gold-400/15 pt-4 text-center sm:flex-row sm:text-left">
          <p className="text-[0.66rem] text-gold-100/55">
            Auteur &amp; concepteur du jeu :{" "}
            <strong className="font-semibold text-gold-200">
              {AUTHOR.fullName}
            </strong>
            <span className="mx-2 text-gold-400/40">·</span>
            {AUTHOR.role}
          </p>
          <p className="text-[0.6rem] uppercase tracking-[0.18em] text-gold-200/35">
            © {new Date().getFullYear()} Vino-Esvi — Tous droits réservés
          </p>
        </div>
      </footer>
    </div>
  );
}
