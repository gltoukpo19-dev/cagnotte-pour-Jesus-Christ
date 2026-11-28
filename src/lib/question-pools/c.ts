import type { BankQuestion } from "./a";

/**
 * Textes de début ou de fin de verset non identifiés : le participant doit
 * retrouver le livre ou l'auteur de l'écrit.
 */
export const poolC: BankQuestion[] = [
  {
    category: "verset",
    reference: "Psaumes 19:2",
    prompt: "« … les cieux racontent la gloire de Dieu, et le firmament annonce l'œuvre de ses mains. » De quel livre ce verset est-il tiré ?",
    options: ["Psaumes", "Ésaïe", "Job", "Proverbes"],
    correctIndex: 0,
    explanation:
      "Psaume 19:2, de David. La création elle-même est une prédication silencieuse de la gloire de Dieu.",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Deutéronome 8:3",
    prompt: "« … l'homme ne vivra pas de pain seulement, mais de tout ce qui sort de la bouche de l'Éternel. » Quel livre ?",
    options: ["Deutéronome", "Exode", "Lévitique", "Josué"],
    correctIndex: 0,
    explanation:
      "Deutéronome 8:3, cité par Jésus dans sa tentation (Matthieu 4:4).",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Psaumes 119:105",
    prompt: "« … ta parole est une lampe à mes pieds, et une lumière sur mon sentier. » Qui en est l'auteur ?",
    options: ["Un psalmiste, dans le livre des Psaumes", "Salomon, dans l'Ecclésiaste", "Jérémie, dans les Lamentations", "Esdras, dans son livre"],
    correctIndex: 0,
    explanation:
      "Psaume 119:105, le grand psaume de la Parole : elle éclaire le pas suivant, pas tout le sentier d'un coup.",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Proverbes 16:9",
    prompt: "« Le cœur de l'homme médite sa voie, mais c'est l'Éternel qui affermit ses pas. » De quel livre ?",
    options: ["Proverbes", "Ecclésiaste", "Psaumes", "Cantique des cantiques"],
    correctIndex: 0,
    explanation:
      "Proverbes 16:9 : la sagesse biblique unit la responsabilité de l'homme et la souveraineté de Dieu.",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Ésaïe 40:31",
    prompt: "« … ceux qui se confient en l'Éternel renouvellent leur force. Ils prennent de nouvelles ailes comme les aigles. » Quel prophète ?",
    options: ["Ésaïe", "Jérémie", "Habacuc", "Zacharie"],
    correctIndex: 0,
    explanation:
      "Ésaïe 40:31, adressé à un peuple épuisé : la force vient de l'attente, non de l'effort.",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Michée 6:8",
    prompt: "« … on t'a fait connaître, ô homme, ce qui est bien ; et ce que l'Éternel demande de toi, c'est… » Qui écrit ces mots ?",
    options: ["Michée", "Amos", "Osée", "Sophonie"],
    correctIndex: 0,
    explanation:
      "Michée 6:8 : pratiquer la justice, aimer la miséricorde, marcher humblement avec son Dieu.",
    level: "profonde",
  },
  {
    category: "verset",
    reference: "Exode 19:6",
    prompt: "« … vous serez pour moi un royaume de prêtres et une nation sainte. » Où cette parole est-elle prononcée ?",
    options: ["Dans l'Exode, au pied du Sinaï", "Dans le Lévitique, au jour des expiations", "Dans l'Apocalypse, devant le trône", "Dans 1 Pierre, adressé aux Églises"],
    correctIndex: 0,
    explanation:
      "Exode 19:6. Pierre reprendra cette identité pour l'Église (1 Pierre 2:9).",
    level: "exigeante",
  },
  {
    category: "verset",
    reference: "Matthieu 22:37",
    prompt: "« Tu aimeras le Seigneur, ton Dieu, de tout ton cœur, de toute ton âme et de toute ta pensée. » Dans quel Évangile Jésus répond-il ainsi ?",
    options: ["Matthieu", "Marc", "Luc", "Jean"],
    correctIndex: 0,
    explanation:
      "Matthieu 22:37 : le premier et le plus grand commandement, cité du Deutéronome 6:5.",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Colossiens 3:1",
    prompt: "« … recherchez les choses d'en haut, là où Christ est assis à la droite de Dieu. » Quel écrit ?",
    options: ["Colossiens", "Éphésiens", "Philippiens", "Hébreux"],
    correctIndex: 0,
    explanation:
      "Colossiens 3:1 : la vie chrétienne se comprend à partir de la position du Christ ressuscité.",
    level: "profonde",
  },
  {
    category: "verset",
    reference: "Habacuc 2:4",
    prompt: "« … le juste vivra par la foi. » De quel livre prophétique ce texte est-il tiré ?",
    options: ["Habacuc", "Joël", "Aggée", "Malachie"],
    correctIndex: 0,
    explanation:
      "Habacuc 2:4, cité par Paul (Romains 1:17 ; Galates 3:11) et par Hébreux 10:38.",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Zacharie 4:6",
    prompt: "« Ce n'est ni par la puissance, ni par la force, mais c'est par mon Esprit, dit l'Éternel des armées. » Qui reçoit cette parole ?",
    options: ["Zorobabel, par Zacharie", "Josué, par Aggée", "Néhémie, par Esdras", "Salomon, par Nathan"],
    correctIndex: 0,
    explanation:
      "Zacharie 4:6, adressé à Zorobabel pour la reconstruction du temple.",
    level: "exigeante",
  },
  {
    category: "verset",
    reference: "Romains 8:1",
    prompt: "« Il n'y a donc maintenant aucune condamnation pour ceux qui sont en Jésus-Christ. » Quel auteur ?",
    options: ["Paul, dans Romains", "Jean, dans sa première épître", "Pierre, dans sa première épître", "Jacques, dans son épître"],
    correctIndex: 0,
    explanation:
      "Romains 8:1 : la conclusion du grand raisonnement de Paul sur la justification.",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Jean 14:6",
    prompt: "« Je suis le chemin, la vérité et la vie ; nul ne vient au Père que par moi. » À quel moment et dans quel Évangile ?",
    options: ["Jean, lors du discours du départ à la Pâque", "Matthieu, dans le sermon sur la montagne", "Luc, sur la route d'Emmaüs", "Marc, à Césarée de Philippe"],
    correctIndex: 0,
    explanation:
      "Jean 14:6, dans la chambre haute, devant des disciples inquiets de son départ.",
    level: "profonde",
  },
  {
    category: "verset",
    reference: "1 Corinthiens 15:26",
    prompt: "« Le dernier ennemi qui sera détruit, c'est la mort. » Où ce verset se trouve-t-il ?",
    options: ["1 Corinthiens, au chapitre de la résurrection", "2 Corinthiens, au chapitre des épreuves", "Apocalypse, au chapitre du millénium", "Romains, au chapitre du baptême"],
    correctIndex: 0,
    explanation:
      "1 Corinthiens 15:26 : la résurrection est la victoire définitive sur la mort.",
    level: "profonde",
  },
  {
    category: "verset",
    reference: "Hébreux 11:6",
    prompt: "« … sans la foi il est impossible de lui être agréable. » Quel livre ?",
    options: ["Hébreux", "Romains", "Jacques", "Galates"],
    correctIndex: 0,
    explanation:
      "Hébreux 11:6 : la foi suppose que Dieu existe et qu'il récompense ceux qui le cherchent.",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Éphésiens 1:7",
    prompt: "« En lui nous avons la rédemption par son sang, la rémission des péchés, selon la richesse de sa grâce. » Quel auteur ?",
    options: ["Paul, dans Éphésiens", "Paul, dans Tite", "Jean, dans l'Apocalypse", "Pierre, dans sa seconde épître"],
    correctIndex: 0,
    explanation:
      "Éphésiens 1:7. Colossiens 1:14 contient une formule très proche.",
    level: "exigeante",
  },
  {
    category: "verset",
    reference: "Romains 5:8",
    prompt: "« … Dieu prouve son amour envers nous, en ce que, lorsque nous étions encore pécheurs, Christ est mort pour nous. » De quel livre ?",
    options: ["Romains", "1 Jean", "Galates", "Actes"],
    correctIndex: 0,
    explanation:
      "Romains 5:8 : l'amour de Dieu n'attend pas que nous soyons dignes.",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Apocalypse 1:11",
    prompt: "« Ce que tu vois, écris-le dans un livre, et envoie-le aux sept Églises ? » À qui ces mots sont-ils adressés ?",
    options: ["À Jean, sur l'île de Patmos", "À Paul, à Rome", "À Pierre, à Antioche", "À Timothée, à Éphèse"],
    correctIndex: 0,
    explanation:
      "Apocalypse 1:11 : les sept Églises d'Asie, premières destinataires du livre.",
    level: "exigeante",
  },
  {
    category: "verset",
    reference: "Apocalypse 12:11",
    prompt: "« … ils l'ont vaincu par le sang de l'Agneau et par la parole de leur témoignage. » Où lisons-nous cela ?",
    options: ["Apocalypse", "1 Jean", "Romains", "Psaumes"],
    correctIndex: 0,
    explanation:
      "Apocalypse 12:11 : la victoire des saints ne tient ni à leur force, ni à leur nombre.",
    level: "profonde",
  },
  {
    category: "verset",
    reference: "Romains 1:16",
    prompt: "« Car je ne rougis point de l'Évangile, car il est la puissance de Dieu pour le salut de quiconque croit. » Qui parle ainsi ?",
    options: ["Paul", "Pierre", "Apollos", "Étienne"],
    correctIndex: 0,
    explanation:
      "Romains 1:16 : c'est Paul, au début de la plus longue de ses lettres.",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Psaumes 150:6",
    prompt: "« Que tout ce qui respire loue l'Éternel ! » Où se trouve cette dernière invitation du psautier ?",
    options: ["Au dernier psaume, louange finale du recueil", "Au premier psaume, introduction", "Dans le cantique de Moïse de l'Exode", "Dans le cantique de Marie de Luc"],
    correctIndex: 0,
    explanation:
      "Psaume 150:6, conclusion de tout le livre des Psaumes.",
    level: "moyenne",
  },
  {
    category: "verset",
    reference: "Job 19:25",
    prompt: "« … je sais que mon Rédempteur est vivant. » Qui prononce cette parole au cœur de la souffrance ?",
    options: ["Job", "Jérémie", "David, dans le Psaume 51", "Élihu, son jeune ami"],
    correctIndex: 0,
    explanation:
      "Job 19:25 : au plus profond du deuil, Job confesse un Rédempteur vivant.",
    level: "profonde",
  },
  {
    category: "verset",
    reference: "Lamentations 3:23",
    prompt: "« … les bontés de l'Éternel ne sont pas épuisées… elles se renouvellent chaque matin. » Où ce chant d'espérance est-il écrit ?",
    options: ["Dans les Lamentations de Jérémie", "Dans le livre de Néhémie", "Dans le Psaume 137", "Dans le livre d'Osée"],
    correctIndex: 0,
    explanation:
      "Lamentations 3:22-23 : l'espérance naît au milieu des ruines de Jérusalem.",
    level: "exigeante",
  },
  {
    category: "verset",
    reference: "2 Timothée 4:7",
    prompt: "« J'ai combattu le bon combat, j'ai achevé la course, j'ai gardé la foi. » Qui écrit ces derniers mots ?",
    options: ["Paul, à la fin de sa vie", "Pierre avant son martyre", "Jean, exilé à Patmos", "Jacques, dans son épître"],
    correctIndex: 0,
    explanation:
      "2 Timothée 4:7 : le testament spirituel de Paul, peu avant son exécution.",
    level: "profonde",
  },
];

/**
 * Questions à support visuel : des scènes symboliques, jamais des personnages.
 */
export const poolD: BankQuestion[] = [
  {
    category: "image",
    reference: "Exode 3:2-6",
    prompt:
      "Identifie la scène : ce buisson embrasé qui ne se consume pas, au milieu d'un désert.",
    options: [
      "L'appel de Moïse au buisson ardent",
      "Le sacrifice d'Élie sur le Carmel",
      "La colonne de feu qui guide Israël",
      "Le char de feu qui enlève Élie",
    ],
    correctIndex: 0,
    explanation:
      "« Le buisson brûlait, sans se consumer… Dieu l'appela du milieu du buisson » (Exode 3:2-4).",
    imageUrl: "/images/signe-buisson-ardent.jpg",
    level: "moyenne",
  },
  {
    category: "image",
    reference: "Exode 31:18 ; 34:1",
    prompt:
      "Que désignent ces deux tables de pierre posées au sommet de la montagne ?",
    options: [
      "Les tables de la Loi remises à Moïse",
      "Les pierres du mémorial du passage du Jourdain",
      "Les tables de la généalogie des douze tribus",
      "Les pierres de l'autel reconstruit par Élie",
    ],
    correctIndex: 0,
    explanation:
      "« Il donna à Moïse deux tables de pierre, écrites du doigt de Dieu » (Exode 31:18), remplacées après la rupture des premières (Exode 34:1).",
    imageUrl: "/images/signe-tables-loi.jpg",
    level: "moyenne",
  },
  {
    category: "image",
    reference: "Exode 25:31-37",
    prompt:
      "Quel objet du sanctuaire cette scène représente-t-elle : l'or travaillé et les sept lampes allumées ?",
    options: [
      "Le chandelier d'or à sept branches",
      "L'autel des parfums",
      "L'arche de l'alliance et son propitiatoire",
      "La table des pains de proposition",
    ],
    correctIndex: 0,
    explanation:
      "« Tu feras un chandelier d'or pur… avec ses sept lampes, afin qu'elles éclairent devant lui » (Exode 25:31, 37).",
    imageUrl: "/images/signe-chandelier-or.jpg",
    level: "profonde",
  },
  {
    category: "image",
    reference: "Matthieu 13:31-32",
    prompt:
      "Identifie la parabole évoquée par cette image : une graine minuscule devenue un grand arbre.",
    options: [
      "La parabole du grain de sénevé",
      "La parabole du semeur et des épines",
      "La parabole du figuier stérile",
      "La parabole des vignerons homicides",
    ],
    correctIndex: 0,
    explanation:
      "« Le royaume des cieux est semblable à un grain de sénevé… il devient un arbre » (Matthieu 13:31-32).",
    imageUrl: "/images/signe-arbre-moutarde.jpg",
    level: "moyenne",
  },
  {
    category: "image",
    reference: "Exode 2:3",
    prompt:
      "À quel épisode cette scène fait-elle écho : un panier de jonc déposé parmi les roseaux, au bord du fleuve ?",
    options: [
      "Moïse exposé dans un panier sur le Nil",
      "Naaman se baignant dans le Jourdain",
      "Ruth glanant dans les champs de Boaz",
      "Jonas précipité dans la mer",
    ],
    correctIndex: 0,
    explanation:
      "« Elle le mit dans un panier de jonc, qu'elle déposa sur le bord du Nil, parmi les roseaux » (Exode 2:3).",
    imageUrl: "/images/signe-corbeille-roseaux.jpg",
    level: "moyenne",
  },
  {
    category: "image",
    reference: "Apocalypse 5:1-5",
    prompt:
      "Ce livre scellé que personne ne semble pouvoir ouvrir évoque une vision précise. Laquelle ?",
    options: [
      "Le livre aux sept sceaux que seul l'Agneau peut ouvrir",
      "Le livre de la loi retrouvé sous le roi Josias",
      "Le rouleau mangé par le prophète Ézéchiel",
      "Le livre de souvenir écrit devant l'Éternel",
    ],
    correctIndex: 0,
    explanation:
      "« Personne… n'était capable d'ouvrir le livre… Ne pleure point ; voici, le lion de la tribu de Juda a vaincu » (Apocalypse 5:3-5).",
    imageUrl: "/images/signe-parchemin-seaux.jpg",
    level: "profonde",
  },
];
