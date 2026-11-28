export type BankQuestion = {
  category: "reflexion" | "image" | "verset";
  reference: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  imageUrl?: string;
  level?: "profonde" | "moyenne" | "exigeante";
};

/** Questions de profonde réflexion — Genèse aux livres historiques. */
export const poolA: BankQuestion[] = [
  {
    category: "reflexion",
    reference: "Genèse 15:2",
    prompt:
      "Abraham vient de recevoir la promesse d'une grande récompense. Quelle est sa toute première réponse à Dieu ?",
    options: [
      "« Que me donneras-tu ? Je m'en vais sans enfant. »",
      "« Donne-moi d'abord la richesse du pays. »",
      "« Montre-moi un signe, et je croirai. »",
      "« Éloigne de moi ce fardeau trop lourd. »",
    ],
    correctIndex: 0,
    explanation:
      "Abraham ose parler à Dieu de sa blessure : il meurt sans enfant, avant même de penser à la récompense. La promesse se heurte à un vide humain.",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "Genèse 22:2",
    prompt:
      "Sur quelle montagne Dieu demande-t-il à Abraham d'offrir Isaac, l'enfant de la promesse ?",
    options: ["Le mont Sinaï", "La montagne de Morija", "Le mont Carmel", "Le mont des Oliviers"],
    correctIndex: 1,
    explanation:
      "« Va-t'en au pays de Morija » (Genèse 22:2). La tradition biblique rattache Morija au lieu où Salomon bâtira le temple.",
    level: "moyenne",
  },
  {
    category: "reflexion",
    reference: "Genèse 28:17",
    prompt:
      "Après son songe de l'échelle qui touche le ciel, Jacob nomme le lieu Béthel. Que signifie ce nom qu'il donne ?",
    options: [
      "« Porte des cieux »",
      "« Maison de Dieu »",
      "« Pierre du serment »",
      "« Lieu de la lutte »",
    ],
    correctIndex: 1,
    explanation:
      "Jacob dit : « Ce n'est autre chose que la maison de Dieu, c'est ici la porte des cieux » (Genèse 28:17). Béthel signifie « maison de Dieu ».",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "Genèse 32:28",
    prompt:
      "Après sa lutte nocturne, Jacob reçoit le nom d'Israël. Quelle signification cette lutte donne-t-elle au nom ?",
    options: [
      "« Celui qui a lutté avec Dieu et avec les hommes, et qui a prévalu »",
      "« Celui que Dieu a béni dès le ventre de sa mère »",
      "« Celui qui a vu la face de l'Éternel et a été épargné »",
      "« Le prince de la paix retrouvée »",
    ],
    correctIndex: 0,
    explanation:
      "L'ange déclare : « Ton nom ne sera plus Jacob, mais tu seras appelé Israël, car tu as lutté avec Dieu et avec les hommes, et tu as prévalu » (Genèse 32:28).",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "Genèse 41:16",
    prompt:
      "Convoqué devant Pharaon pour interpréter les songes, quelle est l'attitude de Joseph ?",
    options: [
      "Il refuse de s'attribuer le mérite : « Ce n'est pas moi, c'est Dieu qui donnera une réponse favorable. »",
      "Il demande d'abord une récompense en argent avant de parler.",
      "Il se fait passer pour un devin égyptien afin d'être cru.",
      "Il garde le silence jusqu'à ce que Pharaon insiste trois fois.",
    ],
    correctIndex: 0,
    explanation:
      "Joseph redirige toute la gloire vers Dieu dès sa sortie de prison (Genèse 41:16). C'est le même homme qu'au chapitre 39.",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "Genèse 50:20",
    prompt:
      "Après la mort de Jacob, ses frères craignent la vengeance de Joseph. Quelle parole Joseph leur adresse-t-il ?",
    options: [
      "« Vous aviez médité de me faire du mal : Dieu l'a changé en bien. »",
      "« Je vous pardonne à condition que vous me serviez désormais. »",
      "« Quittez ce pays, car je ne puis vous regarder en face. »",
      "« Dieu demandera compte du sang de mon père à vos enfants. »",
    ],
    correctIndex: 0,
    explanation:
      "Joseph relit toute son histoire du côté de Dieu : « Vous aviez médité de me faire du mal : Dieu l'a changé en bien, pour accomplir ce qui arrive aujourd'hui, pour sauver la vie à un peuple nombreux » (Genèse 50:20).",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "Exode 3:14",
    prompt:
      "Moïse demande à Dieu son nom devant le buisson ardent. Quelle réponse Dieu lui donne-t-il ?",
    options: [
      "« Celui qui est » : « JE SUIS CE QUE JE SUIS. »",
      "« L'Ancien des jours. »",
      "« Le Très-Haut, maître de l'univers. »",
      "« Le Lion de la tribu de Juda. »",
    ],
    correctIndex: 0,
    explanation:
      "« Dieu dit à Moïse : JE SUIS CE QUE JE SUIS… C'est ainsi que tu répondras aux enfants d'Israël : Celui qui est m'envoie vers vous » (Exode 3:14).",
    level: "moyenne",
  },
  {
    category: "reflexion",
    reference: "Exode 16:22-26",
    prompt:
      "Dans le désert, la manne tombe chaque matin. Qu'arrive-t-il de particulier le sixième jour ?",
    options: [
      "Il en tombe une double portion, la veille du sabbat, et elle ne pourrit pas.",
      "La manne cesse complètement de tomber.",
      "Elle prend un goût de miel et de coriandre.",
      "Elle tombe seulement près de la tente de Moïse.",
    ],
    correctIndex: 0,
    explanation:
      "Le sixième jour, le peuple ramasse deux fois plus pour le jour du repos : « Demain est le jour solennel du sabbat » (Exode 16:22-26).",
    level: "exigeante",
  },
  {
    category: "reflexion",
    reference: "Lévitique 16:21-22",
    prompt:
      "Le jour des expiations, Aaron confesse les fautes d'Israël sur un animal avant de le chasser dans le désert. De quel animal s'agit-il ?",
    options: ["Un bouc vivant", "Un agneau sans défaut", "Un taureau", "Une tourterelle"],
    correctIndex: 0,
    explanation:
      "Le bouc émissaire porte la souillure du peuple et s'en va dans une terre inhabitée (Lévitique 16:21-22), image de la justice et de la grâce mêlées.",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "Nombres 14:24",
    prompt:
      "De la génération sortie d'Égypte, qui entrera effectivement dans le pays promis, selon Nombres 14 ?",
    options: [
      "Caleb et Josué seulement, parce que Caleb fut animé d'un autre esprit.",
      "Moïse et Aaron entreront les premiers.",
      "Toute la tribu de Lévi, parce qu'elle porte l'arche.",
      "Les fils des espions qui étaient montés les premiers.",
    ],
    correctIndex: 0,
    explanation:
      "« Caleb, parce qu'il a été animé d'un autre esprit et qu'il m'a suivi fidèlement » (Nombres 14:24). Josué et lui entreront dans le pays.",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "Nombres 21:8-9",
    prompt:
      "Mordus par les serpents du désert, les Israélites ne guérissent qu'en posant un acte précis. Lequel ?",
    options: [
      "Regarder le serpent d'airain élevé sur une perche.",
      "Boire l'eau du rocher frappé par Moïse.",
      "Manger une poignée de cendre de l'autel.",
      "Toucher l'arche de l'alliance de la main.",
    ],
    correctIndex: 0,
    explanation:
      "Jésus verra dans ce signe l'annonce de sa propre élévation : « Comme Moïse éleva le serpent dans le désert, il faut de même que le Fils de l'homme soit élevé » (Jean 3:14).",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "Deutéronome 30:19-20",
    prompt:
      "Avant son départ, Moïse place devant Israël deux voies. Comment les décrit-il ?",
    options: [
      "« J'ai mis devant toi la vie et la mort, la bénédiction et la malédiction ; choisis la vie. »",
      "« J'ai mis devant toi la richesse et la pauvreté : choisis la sagesse. »",
      "« J'ai mis devant toi la guerre et la paix : choisis le temple. »",
      "« J'ai mis devant toi la loi et la grâce : choisis la loi. »",
    ],
    correctIndex: 0,
    explanation:
      "Le choix est posé comme une question d'amour : « Choisis la vie, afin que tu vives, toi et ta postérité, pour aimer l'Éternel, ton Dieu » (Deutéronome 30:19-20).",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "Josué 5:13-14",
    prompt:
      "Près de Jéricho, Josué voit un homme une épée à la main. Quelle est d'abord sa question, avant de se prosterner ?",
    options: [
      "« Es-tu pour nous ou pour nos ennemis ? »",
      "« Quel est ton nom, pour que je l'invoque ? »",
      "« As-tu vu les murailles de la ville ? »",
      "« Pourquoi ton épée est-elle tirée dans la nuit ? »",
    ],
    correctIndex: 0,
    explanation:
      "La réponse le replace devant Dieu : « Non, mais je suis le chef de l'armée de l'Éternel » (Josué 5:14). La bataille n'est pas la sienne.",
    level: "exigeante",
  },
  {
    category: "reflexion",
    reference: "Juges 7:4-7",
    prompt:
      "Comment Dieu sépare-t-il les hommes de Gédéon pour ne garder que trois cents combattants ?",
    options: [
      "Par la manière de boire l'eau du torrent, ceux qui lapoient comme un chien.",
      "Par ceux qui criaient le plus fort le nom de l'Éternel.",
      "Par un tirage au sort fait sous le chêne de Ophra.",
      "Par les plus jeunes, âgés de moins de trente ans.",
    ],
    correctIndex: 0,
    explanation:
      "Dieu réduit l'armée pour que la délivrance soit attribuée à lui seul : « Le peuple est trop nombreux pour que je livre Madian entre ses mains » (Juges 7:2).",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "Ruth 4:17",
    prompt:
      "Ruth la Moabite devient l'épouse de Boaz. Quel lien ce mariage établit-il avec la maison de David ?",
    options: [
      "Elle enfante Obed, père d'Isaï, père de David.",
      "Elle enfante Obed, qui sera juge sur tout Israël.",
      "Elle devient la nourrice de Samuel.",
      "Elle élève le fils de Noémi, qui épousera la fille de Saül.",
    ],
    correctIndex: 0,
    explanation:
      "« Obed fut père d'Isaï, et Isaï fut père de David » (Ruth 4:17). Une étrangère entre dans la généalogie du Messie.",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "1 Samuel 3:8",
    prompt:
      "Combien de fois Samuel entend-il l'appel avant qu'Éli comprenne que c'est l'Éternel qui parle ?",
    options: ["Trois fois", "Une seule fois", "Sept fois", "Douze fois"],
    correctIndex: 0,
    explanation:
      "Après trois appels, Éli comprend et conseille : « Parle, Éternel, car ton serviteur écoute » (1 Samuel 3:9).",
    level: "exigeante",
  },
  {
    category: "reflexion",
    reference: "1 Samuel 17:40",
    prompt:
      "David refuse l'armure de Saül. Combien de pierres polies prend-il dans le torrent avant d'affronter Goliath ?",
    options: ["Cinq", "Une seule", "Trois", "Sept"],
    correctIndex: 0,
    explanation:
      "Cinq pierres, une fronde, un sac de berger (1 Samuel 17:40). David ne combat pas avec les armes du siècle, mais au nom de l'Éternel.",
    level: "exigeante",
  },
  {
    category: "reflexion",
    reference: "2 Samuel 7:5-11",
    prompt:
      "David veut bâtir une maison à Dieu. Quelle est la réponse de l'Éternel par Nathan ?",
    options: [
      "« Ce n'est pas toi qui me bâtiras une maison, c'est moi qui te bâtirai une maison. »",
      "« Bâtis le temple, mais seulement après la mort de tes ennemis. »",
      "« Je refuse : ton trône est souillé par le sang d'Urie. »",
      "« Fais-le construire par les plus riches de Jérusalem. »",
    ],
    correctIndex: 0,
    explanation:
      "Dieu renverse l'attente : la bénédiction ne dépend pas de l'édifice que David construira, mais de la maison que Dieu lui promet (2 Samuel 7:11-16).",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "2 Samuel 24:24",
    prompt:
      "David refuse de prendre gratuitement l'aire d'Arauna pour offrir un sacrifice. Quelle raison donne-t-il ?",
    options: [
      "« Je n'offrirai point à l'Éternel des holocaustes qui ne me coûtent rien. »",
      "« L'Éternel interdit d'acheter un terrain aux Jébusiens. »",
      "« Le prix demandé est trop élevé pour le trésor royal. »",
      "« Nathan a ordonné d'attendre la fin de la peste. »",
    ],
    correctIndex: 0,
    explanation:
      "Il achète l'aire pour cinquante sicles d'argent (2 Samuel 24:24). Le sacrifice véritable engage le cœur et la bourse.",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "1 Rois 18:33-35",
    prompt:
      "Au mont Carmel, Élie fait inonder l'autel d'eau pour rendre le miracle incontestable. Combien de fois fait-il remplir d'eau ?",
    options: ["Trois fois", "Une fois", "Deux fois", "Sept fois"],
    correctIndex: 0,
    explanation:
      "Douze cruches, trois fois de suite : « Remplissez quatre cruches d'eau et versez-les sur l'holocauste et sur le bois » (1 Rois 18:33-35).",
    level: "exigeante",
  },
  {
    category: "reflexion",
    reference: "1 Rois 19:11-12",
    prompt:
      "La montagne est secouée par le vent, le tremblement de terre et le feu. Dans quoi l'Éternel se manifeste-t-il à Élie ?",
    options: [
      "Dans un souffle doux et léger.",
      "Dans un feu plus ardent que les autres.",
      "Dans un vent qui fend les rochers.",
      "Dans la voix du peuple revenu à l'autel.",
    ],
    correctIndex: 0,
    explanation:
      "La gloire de Dieu ne se confond pas avec le spectaculaire : il parle dans « un murmure doux et léger » (1 Rois 19:12).",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "2 Rois 5:10-14",
    prompt:
      "Naaman vient de Damas chercher sa guérison. Combien de fois doit-il se plonger dans le Jourdain ?",
    options: ["Sept fois", "Trois fois", "Une fois", "Douze fois"],
    correctIndex: 0,
    explanation:
      "Naaman s'irrite d'abord de la simplicité du remède, puis il est guéri après s'être plongé sept fois (2 Rois 5:14).",
    level: "moyenne",
  },
  {
    category: "reflexion",
    reference: "2 Rois 6:17",
    prompt:
      "Élisée demande à Dieu d'ouvrir les yeux de son serviteur effrayé par l'armée ennemie. Que voit alors le jeune homme ?",
    options: [
      "La montagne pleine de chevaux et de chars de feu autour d'Élisée.",
      "Une colonne de nuée qui sépare les deux camps.",
      "Le camp syrien déjà frappé de cécité.",
      "Une foule d'anges enchaînant les soldats.",
    ],
    correctIndex: 0,
    explanation:
      "« Éternel, ouvre ses yeux, pour qu'il voie… La montagne était remplie de chevaux et de chars de feu autour d'Élisée » (2 Rois 6:17).",
    level: "profonde",
  },
  {
    category: "reflexion",
    reference: "2 Chroniques 20:12",
    prompt:
      "Devant la coalition ennemie, le roi Josaphat adresse à Dieu une prière devenue célèbre. Quel est le cœur de cette prière ?",
    options: [
      "« Nous ne savons que faire, mais nos yeux sont sur toi. »",
      "« Donne-nous la force de frapper les premiers. »",
      "« Détourne ce peuple de ses péchés, puis nous combattrons. »",
      "« Envoie Élie sur la montagne pour nous défendre. »",
    ],
    correctIndex: 0,
    explanation:
      "Le récit montre le combat d'intercession avant le combat réel (2 Chroniques 20:12, 20-22).",
    level: "exigeante",
  },
];
