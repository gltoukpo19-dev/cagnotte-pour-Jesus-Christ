import { poolA, type BankQuestion } from "./question-pools/a";
import { poolB } from "./question-pools/b";
import { poolC, poolD } from "./question-pools/c";

export type { BankQuestion };

/** Banque complète : réflexion biblique, versets à identifier et images. */
export const bankQuestions: BankQuestion[] = [
  ...poolA,
  ...poolB,
  ...poolC,
  ...poolD,
];

export const QUESTION_CATEGORY_LABELS: Record<string, string> = {
  reflexion: "Profonde réflexion",
  verset: "Verset à identifier",
  image: "Image à identifier",
};
