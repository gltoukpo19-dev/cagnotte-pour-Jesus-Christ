export type AmountGroup = {
  amount: number;
  /** Questions de base du groupe. */
  questions: number;
  /** Total réel : questions de base + 5 questions bonus (30/55/80/105). */
  total: number;
  slug: string;
  label: string;
  short: string;
  title: string;
  subtitle: string;
  verse: string;
  emoji: string;
  ring: string;
  gradient: string;
  badge: string;
  accent: string;
  bar: string;
};

/**
 * Les quatre groupes de montants. Chaque colonne possède sa propre identité
 * de couleur, inspirée de la gloire de Dieu.
 */
export const AMOUNT_GROUPS: AmountGroup[] = [
  {
    amount: 25000,
    questions: 25,
    total: 30,
    slug: "25000",
    label: "25 000 FCFA",
    short: "25 000",
    title: "Sème de la foi",
    subtitle: "25 questions + 5 bonus = 30 · 25 000 FCFA pour la gloire de Dieu",
    verse: "« La fidélité dans les plus petites choses » — Luc 16:10",
    emoji: "🌱",
    ring: "ring-emerald-400/60",
    gradient:
      "from-emerald-950 via-emerald-800 to-teal-600",
    badge: "bg-emerald-400/20 text-emerald-100 border-emerald-300/40",
    accent: "text-emerald-300",
    bar: "from-emerald-400 to-teal-300",
  },
  {
    amount: 50000,
    questions: 50,
    total: 55,
    slug: "50000",
    label: "50 000 FCFA",
    short: "50 000",
    title: "Foi affermie",
    subtitle: "50 questions + 5 bonus = 55 · 50 000 FCFA pour la gloire de Dieu",
    verse: "« Tout est possible à celui qui croit » — Marc 9:23",
    emoji: "🕊️",
    ring: "ring-sky-400/60",
    gradient: "from-sky-950 via-blue-800 to-indigo-600",
    badge: "bg-sky-400/20 text-sky-100 border-sky-300/40",
    accent: "text-sky-300",
    bar: "from-sky-400 to-cyan-300",
  },
  {
    amount: 75000,
    questions: 75,
    total: 80,
    slug: "75000",
    label: "75 000 FCFA",
    short: "75 000",
    title: "Héritage de la promesse",
    subtitle: "75 questions + 5 bonus = 80 · 75 000 FCFA pour la gloire de Dieu",
    verse: "« Je te donnerai l'héritage des nations » — Psaume 2:8",
    emoji: "👑",
    ring: "ring-fuchsia-400/60",
    gradient: "from-fuchsia-950 via-purple-800 to-violet-600",
    badge: "bg-fuchsia-400/20 text-fuchsia-100 border-fuchsia-300/40",
    accent: "text-fuchsia-300",
    bar: "from-fuchsia-400 to-purple-300",
  },
  {
    amount: 100000,
    questions: 100,
    total: 105,
    slug: "100000",
    label: "100 000 FCFA",
    short: "100 000",
    title: "Couronne de gloire",
    subtitle: "100 questions + 5 bonus = 105 · 100 000 FCFA pour la gloire de Dieu",
    verse: "« Il te couronnera de gloire et d'éclat » — Psaume 8:6",
    emoji: "🔥",
    ring: "ring-amber-400/70",
    gradient: "from-amber-950 via-orange-800 to-yellow-500",
    badge: "bg-amber-400/20 text-amber-100 border-amber-300/40",
    accent: "text-amber-300",
    bar: "from-amber-300 to-yellow-200",
  },
];

export const GROUP_AMOUNTS = AMOUNT_GROUPS.map((g) => g.amount);

/**
 * Difficulté progressive selon le numéro d'essai dans le groupe :
 * essai 1 → « moyenne » d'abord, essai 2 → « profonde », essai 3 → « exigeante ».
 */
export const DIFFICULTY_BY_ATTEMPT: Record<number, string[]> = {
  1: ["moyenne", "profonde", "exigeante"],
  2: ["profonde", "exigeante", "moyenne"],
  3: ["exigeante", "profonde", "moyenne"],
};

export function difficultyLabel(attemptInGroup: number): string {
  if (attemptInGroup <= 1) return "Niveau 1 · fondation";
  if (attemptInGroup === 2) return "Niveau 2 · approfondi";
  return "Niveau 3 · exigeant";
}

/**
 * Ajuste le meilleur montant affiché selon le nombre d'essais consommés :
 * - 12 essais atteints (tous épuisés) → −50 %
 * - moins de 6 essais → −15 %
 * - sinon → inchangé
 */
export function applyBestAdjustment(
  best: number,
  attemptsUsed: number,
  limit: number,
): number {
  if (attemptsUsed >= limit) return Math.floor(best * 0.5);
  if (attemptsUsed < 6) return Math.floor(best * 0.85);
  return best;
}

/** Auteur du jeu Vino-Esvi. */
export const AUTHOR = {
  fullName: "Guy Landry Toukpo",
  role: "Auteur du jeu Vino-Esvi",
  initials: "GT",
  verse: "« Que tout ce qui respire loue l'Éternel ! » — Psaume 150:6",
} as const;

export type GroupProgress = {
  amount: number;
  attempts: number;
  remaining: number;
  locked: boolean;
  chosen: boolean;
};

export function findGroup(amount: number): AmountGroup | undefined {
  return AMOUNT_GROUPS.find((g) => g.amount === amount);
}

export function groupByAmount(amount: number): AmountGroup {
  return findGroup(amount) ?? AMOUNT_GROUPS[0];
}

/** Constantes du règlement, alignées sur les règles du jeu. */
export const RULES = {
  questionSeconds: 25,
  answersPerSeries: 5,
  graceThreshold: 7,
  graceShieldsPerGrant: 2,
  bonusPerMistake: 5,
  // Le TOTAL de questions bonus ajoutées ne doit jamais dépasser 5 par partie.
  maxBonusQuestions: 5,
  // Le montant initial du groupe ne peut JAMAIS augmenter : une bonne réponse
  // laisse la cagnotte stable (0 F), seule une erreur la diminue.
  pointPerCorrect: 0,
  penaltyPerWrong: 1000,
  maxAttempts: 12,
  maxAttemptsPerGroup: 3,
  pauseMinutes: 30,
  waitDaysAfterFailure: 40,
} as const;

export const TRIBE_NAMES = [
  "Ruben",
  "Siméon",
  "Lévi",
  "Juda",
  "Dan",
  "Nephthali",
  "Gad",
  "Aser",
  "Issacar",
  "Zabulon",
  "Joseph",
  "Benjamin",
];
