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

/** Style visuel d'une colonne de groupe, attribué selon sa position. */
export type GroupStyle = Pick<
  AmountGroup,
  "emoji" | "ring" | "gradient" | "badge" | "accent" | "bar"
>;

export const GROUP_STYLES: GroupStyle[] = AMOUNT_GROUPS.map((group) => ({
  emoji: group.emoji,
  ring: group.ring,
  gradient: group.gradient,
  badge: group.badge,
  accent: group.accent,
  bar: group.bar,
}));

/** Groupe tel que stocké en base (modifiable par l'administrateur). */
export type StoredGroup = {
  amount: number;
  questions: number;
  title?: string;
};

/**
 * Construit un AmountGroup complet (avec style) à partir d'un groupe stocké.
 * Le style dépend de la position : les colonnes restent toujours bien colorées.
 */
export function buildAmountGroup(
  index: number,
  stored: StoredGroup,
): AmountGroup {
  const style = GROUP_STYLES[index % GROUP_STYLES.length];
  const amount = Math.max(1000, Math.floor(stored.amount));
  const questions = Math.max(5, Math.floor(stored.questions));
  return {
    amount,
    questions,
    total: questions + RULES.maxBonusQuestions,
    slug: String(amount),
    label: `${amount.toLocaleString("fr-FR")} FCFA`,
    short: amount.toLocaleString("fr-FR"),
    title:
      stored.title?.trim() ||
      ["Sème de la foi", "Foi affermie", "Héritage de la promesse", "Couronne de gloire", "Lumière montante", "Trésor céleste"][index % 6],
    subtitle: `${questions} questions + ${RULES.maxBonusQuestions} bonus = ${questions + RULES.maxBonusQuestions} · ${amount.toLocaleString("fr-FR")} FCFA pour la gloire de Dieu`,
    verse: AMOUNT_GROUPS[index % AMOUNT_GROUPS.length].verse,
    ...style,
  };
}

/**
 * Valide et normalise les groupes lus en base. Retourne les groupes par
 * défaut si la valeur est invalide.
 */
export function normalizeAmountGroups(raw: unknown): AmountGroup[] {
  if (!Array.isArray(raw) || raw.length < 2 || raw.length > 6) {
    return AMOUNT_GROUPS;
  }
  const seen = new Set<number>();
  const groups: AmountGroup[] = [];
  for (const item of raw) {
    const amount = Number((item as StoredGroup)?.amount);
    const questions = Number((item as StoredGroup)?.questions);
    if (
      !Number.isFinite(amount) ||
      !Number.isFinite(questions) ||
      amount < 1000 ||
      questions < 5 ||
      questions > 500 ||
      seen.has(amount)
    ) {
      return AMOUNT_GROUPS;
    }
    seen.add(amount);
    groups.push(
      buildAmountGroup(groups.length, {
        amount,
        questions,
        title: (item as StoredGroup)?.title,
      }),
    );
  }
  return groups;
}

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

/* ------------------------------------------------------------------ */
/* Bilan affiché à la date de fin de la campagne                       */
/* ------------------------------------------------------------------ */

export type GroupReport = {
  amount: number;
  label: string;
  attempts: number;
  bestPot: number;
  bestErrors: number;
  threshold: number;
  /** valeur retenue pour ce groupe (meilleur montant, ou moyenne des 3 essais si seuil atteint) */
  value: number;
  averaged: boolean;
};

export type CampaignReport = {
  attemptsUsed: number;
  limit: number;
  amount: number;
  totalRaw: number;
  multiplier: number;
  tierLabel: string;
  label: string;
  detail: string;
  groups: GroupReport[];
  /** 12 essais atteints : félicitations + cantiques de joie */
  completed12: boolean;
};

/** Seuils d'erreurs du meilleur essai (parmi les 3) déclenchant la moyenne du groupe. */
export const GROUP_ERROR_THRESHOLDS: Record<number, number> = {
  100000: 50,
  75000: 37,
  50000: 25,
  25000: 12,
};

/** Seuil pour un groupe : seuil fixe pour les 4 montants classiques, sinon ~45 % des questions. */
export function errorThresholdFor(amount: number, totalQuestions: number): number {
  return GROUP_ERROR_THRESHOLDS[amount] ?? Math.max(1, Math.round(totalQuestions * 0.45));
}

/** Multiplicateur du palier selon le nombre d'essais à la date de fin. */
export function campaignTierMultiplier(attemptsUsed: number, limit: number): { multiplier: number; label: string } {
  if (attemptsUsed >= limit) return { multiplier: 1, label: "12 essais (12 tribus) atteints : montant validé sans réduction" };
  if (attemptsUsed >= 10) return { multiplier: 0.4, label: "Essais 10–11 : montant diminué de 60 %" };
  if (attemptsUsed >= 8) return { multiplier: 0.35, label: "Essais 8–9 : montant diminué de 65 %" };
  if (attemptsUsed >= 6) return { multiplier: 0.32, label: "Essais 6–7 : montant diminué de 68 %" };
  if (attemptsUsed >= 4) return { multiplier: 0.3, label: "Essais 4–5 : montant diminué de 70 %" };
  if (attemptsUsed >= 2) return { multiplier: 0.25, label: "Essais 2–3 : montant diminué de 75 %" };
  return { multiplier: 0, label: "1 seul essai : montant affiché = 0" };
}

type ReportGame = { groupAmount: number; pot: number; wrongCount: number };

/**
 * Bilan de fin de campagne, par groupe de montant :
 * - meilleur essai du groupe = partie au plus haut montant ;
 * - si ses erreurs >= seuil du groupe → valeur du groupe = moyenne des 3 essais
 *   (essais manquants comptés comme 0) ;
 * - sinon → valeur = meilleur montant du groupe ;
 * - total = somme des valeurs des groupes, puis réduction selon le palier
 *   d'essais atteints (12 tribus = sans réduction + félicitations).
 */
export function buildCampaignReport(
  games: ReportGame[],
  amountGroups: AmountGroup[],
  attemptsUsed: number,
  limit: number,
): CampaignReport {
  const groups: GroupReport[] = amountGroups.map((group) => {
    const inGroup = games.filter((g) => g.groupAmount === group.amount);
    const attempts = inGroup.length;
    const best = inGroup.reduce((max, g) => (g.pot > (max?.pot ?? -1) ? g : max), undefined as ReportGame | undefined);
    const bestPot = best?.pot ?? 0;
    const bestErrors = best?.wrongCount ?? 0;
    const threshold = errorThresholdFor(group.amount, group.total);
    const averaged = attempts > 0 && bestErrors >= threshold;
    // moyenne des 3 essais, essais manquants = 0
    const sumPots = inGroup.reduce((sum, g) => sum + g.pot, 0);
    const value = averaged ? sumPots / 3 : bestPot;
    return {
      amount: group.amount,
      label: group.label,
      attempts,
      bestPot,
      bestErrors,
      threshold,
      value: Math.floor(value),
      averaged,
    };
  });

  const totalRaw = groups.reduce((sum, g) => sum + g.value, 0);
  const tier = campaignTierMultiplier(attemptsUsed, limit);
  const amount = Math.floor(totalRaw * tier.multiplier);
  const completed12 = attemptsUsed >= limit;

  return {
    attemptsUsed,
    limit,
    amount,
    totalRaw: Math.floor(totalRaw),
    multiplier: tier.multiplier,
    tierLabel: tier.label,
    label: completed12
      ? "Montant à remporter — 12 tribus parcourues !"
      : "Bilan de fin de campagne",
    detail: `${attemptsUsed}/${limit} essais joués à la date de fin. Total des groupes : ${Math.floor(totalRaw)} F × ${Math.round(tier.multiplier * 100)} % (${tier.label}).`,
    groups,
    completed12,
  };
}

/** Cantiques de joie affichés quand les 12 tribus sont atteintes. */
export const JOY_SONGS = [
  "Psaume 150 — « Que tout ce qui respire loue l'Éternel ! »",
  "Psaume 95 — « Chantez à l'Éternel un cantique nouveau. »",
  "Psaume 100 — « Faites retentir son louange dans toute la terre. »",
  "Psaume 33 — « Que notre secours soit dans le nom de l'Éternel. »",
  "Psaume 118:24 — « Voici le jour que l'Éternel a fait : réjouissons-nous ! »",
];

/** Message WhatsApp de rappel après campagne pour les participants n'ayant pas atteint les 12 essais. */
export const REMINDER_MESSAGE = `Cher participant,
Le Dieu que tu recherches, auprès de qui tu réclames le succès, la délivrance et les bénédictions, t'a pourtant présenté les douze tribus. Mais toi, as-tu pris le temps de considérer ces douze tribus en accomplissant les douze essais qui t'étaient proposés ?
Tu as eu l'occasion de parcourir ce chemin de connaissance, de réflexion et de sagesse, mais tu n'es pas allé jusqu'au bout de cette expérience.
Souviens-toi de cette parole : « La crainte de l'Éternel est le commencement de la sagesse. » (Proverbes 9:10)
Ne recherchons pas seulement les bénédictions de Dieu, recherchons également la connaissance de sa Parole, car c'est en elle que nous grandissons dans la foi, la sagesse et le discernement.
Que cette interpellation soit pour toi une invitation à aller plus loin dans ta marche avec Dieu.
VINO-ESVI – Vie Nouvelle, Espérance Vivante.`;

export const GRACE_ATTEMPT_MIN = 10;
export const GRACE_ATTEMPT_MAX = 12;

export function isGraceAttempt(attemptNumber: number): boolean {
  return (
    attemptNumber >= GRACE_ATTEMPT_MIN && attemptNumber <= GRACE_ATTEMPT_MAX
  );
}

export const GRACE_ATTEMPT_LABEL = "essais 10, 11 et 12 uniquement";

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
  /** 3 essais atteints dans ce groupe : une 4e tentative est refusée et
   *  propose de choisir un autre montant. */
  exhausted: boolean;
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
