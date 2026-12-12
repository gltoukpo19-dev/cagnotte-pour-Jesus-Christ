/**
 * Contenu des procédures affichées dans l'espace administrateur.
 * Aucun import serveur ici : ce fichier est aussi utilisé par le client.
 */

export type GuideStep = {
  id: string;
  title: string;
  detail?: string;
  bullets?: string[];
  code?: string;
  note?: string;
  warning?: string;
};

export type GuideTab = {
  id: string;
  label: string;
  icon: string;
  title: string;
  subtitle: string;
  steps: GuideStep[];
  checklist?: { title: string; items: string[] };
  extra?: { title: string; steps: GuideStep[] };
};

/* ------------------------------------------------------------------ */
/* 1. PROCÉDURE ADMINISTRATEUR                                        */
/* ------------------------------------------------------------------ */

export const adminTab: GuideTab = {
  id: "administrateur",
  label: "Procédure administrateur",
  icon: "🛡️",
  title: "Procédure administrateur, étape par étape",
  subtitle:
    "De la connexion à l'envoi des liens WhatsApp : tout ce que l'administrateur doit faire, dans l'ordre.",
  steps: [
    {
      id: "adm-1",
      title: "Se connecter à l'espace réservé",
      detail:
        "L'administration n'est jamais visible par les participants : elle vit à une adresse séparée, protégée par un code PIN.",
      bullets: [
        "Ouvrir https://votre-domaine/admin",
        "Saisir le code administrateur (ADMIN_PIN). En local par défaut : gloire2026.",
        "La session dure 12 heures ; le bouton « Déconnexion » la ferme immédiatement.",
        "Ne jamais envoyer cette adresse ni ce code à un participant.",
      ],
      warning:
        "Avant la mise en ligne, remplacez le code par défaut par un code long et unique (variable ADMIN_PIN).",
    },
    {
      id: "adm-2",
      title: "Paramétrer la campagne et la date de fin",
      detail:
        "Le jeu fonctionne par campagnes. Une campagne possède un nom, une date de fin des 12 parties et des règles.",
      bullets: [
        "Tableau de bord → carte « Calendrier & paramètres de la campagne ».",
        "Renseigner le nom de la campagne (ex. « Campagne Vino-Esvi — Pâques 2026 »).",
        "Fixer la date et l'heure de fin des 12 parties (heure d'Abidjan, GMT).",
        "Vérifier les essais par participant (12) et la durée de pause (30 minutes).",
        "Cliquer sur « Enregistrer les paramètres ». Le bandeau du haut confirme la date.",
        "Après cette date, toute nouvelle partie est refusée automatiquement.",
      ],
      note: "La date de fin concerne les nouvelles parties. Une partie déjà ouverte peut être terminée par le participant.",
    },
    {
      id: "adm-2b",
      title: "Modifier les groupes de montants et l'apparence",
      detail:
        "Carte « Apparence & groupes de la prochaine campagne » : vous pouvez changer les montants/questions (2 à 6 groupes) et choisir le thème (couleurs + polices).",
      bullets: [
        "Les nouveaux groupes s'appliquent aux prochaines campagnes/parties ; les parties en cours gardent leur montant.",
        "À chaque « nouvelle campagne », le thème tourne automatiquement au suivant (4 thèmes : Gloire d'Or, Nuit Royale, Jardin d'Émeraude, Aube de Pâques).",
        "Chaque colonne de groupe reçoit automatiquement une couleur selon sa position.",
      ],
    },
    {
      id: "adm-3",
      title: "Enregistrer les participants (nom, prénom, WhatsApp)",
      detail:
        "Le participant ne peut pas s'inscrire seul : c'est l'administrateur qui crée la fiche et le lien.",
      bullets: [
        "Carte « Enregistrer un participant » : Nom, Prénom(s), Numéro WhatsApp.",
        "Saisir le numéro au format international (ex. +225 07 00 00 00 00) : c'est ce numéro qui recevra le lien.",
        "Une note interne facultative aide au suivi (église, ville, groupe).",
        "Cliquer sur « Enregistrer et générer le lien » : le lien personnel apparaît immédiatement dans la liste.",
        "Répéter pour chaque participant. Le compteur « Participants » se met à jour.",
      ],
      warning:
        "Un lien = une personne. Ne jamais réutiliser le même lien pour deux participants : les essais et la cagnotte seraient mélangés.",
    },
    {
      id: "adm-4",
      title: "Envoyer le lien personnel sur WhatsApp",
      detail:
        "Chaque fiche de la liste possède deux boutons : « Copier le lien » et « WhatsApp ».",
      bullets: [
        "Bouton « WhatsApp » : ouvre la conversation du numéro avec un message déjà rédigé contenant le lien.",
        "Bouton « Copier le lien » : copie directement l'adresse /play/… à coller où vous voulez.",
        "Après l'envoi, cliquer sur la fiche puis « Marquer le lien comme envoyé » pour garder la trace.",
        "Le lien est valable pour 12 parties (les 12 tribus d'Israël).",
        "En cas de perte ou de fuite du lien : fiche participant → « Générer un nouveau lien » (l'ancien est invalidé).",
      ],
      note: "Aucune API WhatsApp payante n'est nécessaire : le bouton prépare le message dans WhatsApp Web ou l'application.",
    },
    {
      id: "adm-5",
      title: "Suivre la liste des participants",
      detail:
        "Le tableau central donne en un coup d'œil l'état de chaque participant.",
      bullets: [
        "Colonne « Groupes choisis » : montants joués et nombre d'essais dans chacun (ex. 25 000 F · 2/3).",
        "Colonne « Essais » : essais consommés sur 12, essais restants, ou blocage 40 jours avec la date de retour.",
        "Colonne « Dernière partie » : montant restant, date et statut (en cours, en pause, terminée, fermée).",
        "Barre de recherche : filtrer par nom, prénom, numéro WhatsApp ou code du lien.",
        "Bandeau « Dernières réponses » : flux des réponses récentes (juste / erreur / temps écoulé).",
      ],
    },
    {
      id: "adm-6",
      title: "Consulter un groupe de montant et les réponses",
      detail:
        "Les quatre colonnes colorées du tableau de bord mènent au détail des essais du groupe.",
      bullets: [
        "Cliquer sur une colonne (25 000, 50 000, 75 000 ou 100 000 F).",
        "La page du groupe liste chaque participant ayant joué, avec bonnes réponses, erreurs et cagnotte.",
        "Cliquer sur une ligne pour ouvrir le détail : question, réponse donnée, bonne réponse, verdict (juste / erreur / temps écoulé), temps passé et impact en FCFA.",
        "Mention « (grâce) » lorsqu'une erreur n'a pas diminué la cagnotte.",
        "Le lien « Fiche → » ouvre la fiche complète du participant.",
      ],
    },
    {
      id: "adm-7",
      title: "Gérer la fiche d'un participant",
      detail:
        "Chaque participant possède une fiche avec son identité, ses liens et son historique complet.",
      bullets: [
        "Modifier nom, prénom, WhatsApp et note interne → « Enregistrer la fiche ».",
        "« Remettre les 12 essais » : remet les essais à zéro et lève le blocage de 40 jours pour ce participant.",
        "« Générer un nouveau lien » : crée un nouveau code si le précédent est compromis.",
        "« Marquer le lien comme envoyé » : horodate l'envoi pour votre suivi.",
        "« Supprimer le participant » : supprime la fiche et tout son historique (action définitive, confirmation demandée).",
        "La section « Parties et réponses » détaille chaque essai, question par question.",
      ],
    },
    {
      id: "adm-8",
      title: "Ouvrir de nouvelles parties / lever les blocages",
      detail:
        "Après 12 essais, un participant est bloqué 40 jours. L'administrateur peut décider d'une nouvelle campagne.",
      bullets: [
        "Tableau de bord → carte « Ouvrir de nouvelles parties ».",
        "Cliquer sur « Remettre les 12 essais à tous » et confirmer.",
        "Effet : 12 essais rendus à tous, blocages levés, compteurs des groupes (3 essais) remis à zéro.",
        "L'historique des parties et les cagnottes déjà affichées restent consultables.",
        "La date de fin des nouvelles parties est fixée à 45 jours, puis ajustable dans le calendrier.",
        "Pour un seul participant, utiliser plutôt « Remettre les 12 essais » de sa fiche.",
      ],
      warning:
        "Cette action est réservée aux décisions d'ouverture : elle ne se révoque pas. Vérifiez la date avant de confirmer.",
    },
    {
      id: "adm-9",
      title: "Gérer la banque de questions",
      detail:
        "L'onglet « Banque de questions » contient les questions de réflexion, les versets et les images à identifier.",
      bullets: [
        "Compteurs par catégorie : Profonde réflexion, Verset à identifier, Image à identifier.",
        "Filtres par catégorie pour contrôler la banque avant une campagne.",
        "« Active / Désactivée » : retire ou remet une question dans le jeu, sans la supprimer.",
        "Formulaire d'ajout : catégorie, référence biblique, question, 4 propositions, bonne réponse, explication.",
        "Image à identifier : choisissez la catégorie « Image à identifier », puis ENVOYEZ le fichier image (bouton « fichier », 8 Mo max) ou collez une URL. L'image est automatiquement embarquée dans la question (aperçu visible dans le tableau) : elle s'affiche partout, sans dépendre de /public. Aucun personnage : scènes/symboles uniquement.",
        "Cycle 1 : tant qu'une question inédite existe pour le participant, seules des questions jamais vues sont servies. Cycle 2+ (banque épuisée pour lui) : reformulations renouvelées (amorces différentes, réponses remélangées), même bonne réponse ; jamais deux fois la même question dans une même partie.",
        "Gardez au moins 105 questions actives pour couvrir un gros joueur (100 + 5 bonus).",
      ],
      note: "Une question en double est refusée : le texte exact ne peut pas être enregistré deux fois.",
    },
    {
      id: "adm-10",
      title: "Routine, sécurité et sauvegarde",
      detail:
        "Trois habitudes suffisent pour administrer sereinement une campagne.",
      bullets: [
        "Chaque jour : ouvrir le tableau de bord, vérifier les parties en cours et les blocages.",
        "Chaque nouveau participant : créer la fiche, copier le lien, envoyer, marquer comme envoyé.",
        "Avant chaque vague d'inscriptions : vérifier le nom de campagne et la date de fin.",
        "Sécurité : code ADMIN_PIN long, jamais partagé ; l'adresse /admin n'est communiquée à personne.",
        "Sauvegarde : activer les sauvegardes automatiques de la base chez l'hébergeur (Neon, Supabase, Railway).",
        "Supprimer les comptes de démonstration avant la vraie campagne.",
      ],
      code: "# Vérifier rapidement l'état général (sur le serveur)\ncurl https://votre-domaine/api/health\n# Attendu : {\"ok\":true}",
    },
  ],
  checklist: {
    title: "À vérifier avant d'envoyer les liens",
    items: [
      "Le code administrateur n'est plus celui de démonstration.",
      "Le nom de campagne et la date de fin sont enregistrés.",
      "Les participants sont créés avec le bon numéro WhatsApp international.",
      "Chaque participant a bien reçu SON lien (pas celui d'un autre).",
      "La page /play/… s'ouvre et affiche « Fais ton choix ».",
      "Une réponse juste laisse la cagnotte stable (jamais d'augmentation) et une erreur retire 1 000 F.",
      "Le tableau de bord montre les essais et les groupes choisis.",
      "Les comptes de démonstration sont supprimés ou désactivés.",
    ],
  },
};

/* ------------------------------------------------------------------ */
/* 2. MISE EN LIGNE                                                    */
/* ------------------------------------------------------------------ */

export const deployTab: GuideTab = {
  id: "mise-en-ligne",
  label: "Mise en ligne",
  icon: "🚀",
  title: "Mettre le jeu en ligne sans erreur",
  subtitle:
    "Procédure Vercel + PostgreSQL managé, dans l'ordre exact. Comptez 25 à 40 minutes la première fois.",
  steps: [
    {
      id: "dep-1",
      title: "Réunir les pré-requis",
      bullets: [
        "Un compte GitHub, un compte Vercel (gratuit) et une base PostgreSQL managée (Neon, Supabase, Railway ou Render).",
        "Node.js 20 ou plus installé sur votre ordinateur.",
        "Le projet fonctionnel en local (voir l'onglet « Test local »).",
        "Facultatif : un nom de domaine (ex. jeu.vino-esvi.org).",
      ],
      note: "Ne fixez le nom de domaine définitif qu'avant l'envoi des liens : changer de domaine invaliderait les liens déjà distribués.",
    },
    {
      id: "dep-2",
      title: "Valider le projet en local avant l'envoi",
      detail: "On ne déploie jamais un projet qui ne passe pas ces quatre commandes.",
      code: "npm install\nnpx drizzle-kit push\nnpm run build\nnpm run start\n# puis ouvrir http://localhost:3000/api/health  ->  {\"ok\":true}",
      warning:
        "Si `npm run build` échoue, corrigez d'abord : le déploiement échouera exactement de la même façon.",
    },
    {
      id: "dep-3",
      title: "Créer la base de données de production",
      bullets: [
        "Créer un nouveau projet PostgreSQL chez l'hébergeur choisi (région proche de vos joueurs : Europe ou Afrique).",
        "Copier la chaîne de connexion complète (elle contient le mot de passe et souvent ?sslmode=require).",
        "La conserver dans un gestionnaire de mots de passe : elle sera saisie deux fois (migration + Vercel).",
        "Ne jamais réutiliser la base de développement locale pour la production.",
      ],
      code: "postgresql://utilisateur:motdepasse@hote:5432/base?sslmode=require",
    },
    {
      id: "dep-4",
      title: "Créer les tables sur la base de production",
      detail:
        "Cette commande applique le schéma Drizzle sur la base distante. À faire depuis votre ordinateur.",
      code: 'DATABASE_URL="postgresql://utilisateur:motdepasse@hote:5432/base?sslmode=require" npx drizzle-kit push',
      bullets: [
        "Attendre « Changes applied ».",
        "Dans l'éditeur SQL de l'hébergeur, vérifier la présence des 5 tables : settings, participants, questions, games, game_questions.",
        "Ne pas insérer de données à la main : le jeu initialise la campagne, les questions et les comptes de démonstration au premier chargement.",
      ],
      warning:
        "Erreur « relation does not exist » plus tard = cette étape a été oubliée ou exécutée sur la mauvaise base.",
    },
    {
      id: "dep-5",
      title: "Mettre le code sur GitHub",
      detail:
        "Le fichier .gitignore fourni empêche l'envoi de .env, node_modules et .next. Vérifiez-le avant le premier commit.",
      code:
        'git init\ngit add .\ngit status            # .env ne doit PAS apparaître\ngit commit -m "Jeu Vino-Esvi prêt pour la production"\ngit branch -M main\ngit remote add origin https://github.com/<compte>/<depot>.git\ngit push -u origin main',
      warning:
        "Si .env apparaît dans `git status`, exécutez `git rm --cached .env` avant de committer : les secrets ne doivent jamais être publiés.",
    },
    {
      id: "dep-6",
      title: "Importer le projet sur Vercel",
      bullets: [
        "Vercel → Add New → Project → Import Git Repository → choisir le dépôt.",
        "Framework preset : Next.js (détection automatique).",
        "Build Command : npm run build. Output Directory : laisser vide (géré par Next.js).",
        "Install Command : npm install. Ne pas modifier le dossier source.",
        "Ne pas cliquer sur Deploy tout de suite : ajoutez d'abord les variables d'environnement (étape 7).",
      ],
    },
    {
      id: "dep-7",
      title: "Ajouter les variables d'environnement (avant le build)",
      detail:
        "Le jeu exige DATABASE_URL dès la compilation. Sans elle, le build échoue avec « DATABASE_URL is required ».",
      code:
        "# 1) Générer une valeur aléatoire solide pour ADMIN_SECRET\nopenssl rand -hex 32\n\n# 2) Variables à créer dans Vercel (Production + Preview)\nDATABASE_URL = postgresql://utilisateur:motdepasse@hote:5432/base?sslmode=require\nADMIN_PIN    = votre-code-administrateur-long-et-unique\nADMIN_SECRET = la-chaine-aleatoire-obtenue-ci-dessus",
      bullets: [
        "Vercel → Settings → Environment Variables.",
        "Ajouter chaque variable pour les environnements Production ET Preview.",
        "ADMIN_SECRET : générer une valeur aléatoire longue (première commande ci-dessous).",
        "Changer ADMIN_PIN ou ADMIN_SECRET nécessite un redéploiement pour être pris en compte.",
      ],
    },
    {
      id: "dep-8",
      title: "Déployer puis vérifier la santé de l'application",
      code:
        "# 1) cliquer sur Deploy dans Vercel et attendre « Ready »\n# 2) vérifier la base et le serveur :\ncurl https://votre-domaine/api/health\n# Attendu : {\"ok\":true}",
      bullets: [
        "Build vert dans Vercel (onglet Deployments → logs).",
        "/api/health renvoie {\"ok\":true} : la base est joignable.",
        "/ affiche la page d'accueil avec les quatre colonnes colorées.",
        "/admin affiche l'écran de connexion (et non une erreur).",
      ],
      warning:
        "Une page blanche ou une erreur 500 à l'accueil signifie presque toujours : DATABASE_URL absente/incorrecte, ou tables non créées (étape 4).",
    },
    {
      id: "dep-9",
      title: "Recette en ligne (à faire avant d'envoyer les liens)",
      detail:
        "Parcours complet sur téléphone et ordinateur, avec un participant de test.",
      bullets: [
        "Se connecter à /admin avec ADMIN_PIN et vérifier le tableau de bord.",
        "Créer un participant de test avec votre propre numéro WhatsApp.",
        "Copier son lien, l'ouvrir sur téléphone : « Fais ton choix » doit s'afficher.",
        "Choisir 25 000 F, répondre à 5 questions, vérifier que la cagnotte reste stable si juste et baisse de 1 000 F si erreur, puis le choix pause.",
        "Vérifier dans /admin et dans le groupe 25 000 que les réponses apparaissent.",
        "Recharger la page du jeu : la partie reprend au bon endroit, sans remettre la cagnotte à zéro.",
        "Supprimer ensuite le participant de test depuis sa fiche.",
      ],
    },
    {
      id: "dep-10",
      title: "Sécuriser et préparer la vraie campagne",
      bullets: [
        "ADMIN_PIN définitif et ADMIN_SECRET définitif enregistrés dans Vercel, puis redéploiement.",
        "Supprimer les participants de démonstration (Grâce Démo, Emmanuel Koffi, Esther N'Guessan).",
        "Vérifier que /admin n'est jamais mentionné sur la page publique.",
        "Dans le tableau de bord : nom de campagne et date de fin enregistrés.",
        "Créer les participants réels et envoyer chaque lien individuellement sur WhatsApp.",
        "Activer les sauvegardes automatiques de la base et noter le contact du support de l'hébergeur.",
      ],
      note: "Le jeton de démonstration /play/demo-vino-esvi-2026 doit être supprimé ou son participant réinitialisé avant l'ouverture au public.",
    },
    {
      id: "dep-11",
      title: "Domaine personnalisé et liens WhatsApp",
      bullets: [
        "Vercel → Settings → Domains → Add : saisir votre domaine (ex. jeu.vino-esvi.org).",
        "Ajouter chez le registrar l'enregistrement indiqué (CNAME vers cname.vercel-dns.com, ou A pour un domaine racine).",
        "Attendre la validation « Valid Configuration » et le certificat HTTPS automatique.",
        "Ouvrir un lien /play/… sur le domaine définitif pour vérifier.",
        "Si le domaine change après l'envoi des liens : fiche participant → « Générer un nouveau lien » puis renvoyer.",
      ],
      warning:
        "Les liens copiés utilisent le domaine affiché dans le navigateur de l'administrateur : envoyez-les toujours depuis le domaine définitif.",
    },
    {
      id: "dep-12",
      title: "Mises à jour et exploitation",
      bullets: [
        "Nouvelle version : git push sur main → Vercel reconstruit automatiquement.",
        "Changement de structure de base : exécuter `npx drizzle-kit push` depuis votre machine AVANT de déployer le code.",
        "Surveiller /api/health (une alerte simple par jour suffit).",
        "Sauvegarder la base avant chaque opération sensible (nouvelle campagne, nettoyage).",
        "En cas d'incident : Vercel → Deployments → choisir un déploiement précédent → Promote to Production.",
      ],
      code: "git add . && git commit -m \"Mise à jour\" && git push\n# puis vérifier /api/health après le déploiement",
    },
  ],
  extra: {
    title: "Variante : hébergement VPS (Nginx + pm2 + PostgreSQL)",
    steps: [
      {
        id: "vps-1",
        title: "Installer le serveur",
        code:
          "sudo apt update && sudo apt install -y nodejs npm postgresql nginx git\nsudo -u postgres createuser vino --pwprompt\nsudo -u postgres createdb vino_esvi -O vino",
      },
      {
        id: "vps-2",
        title: "Déployer l'application",
        code:
          'git clone <votre-depot> /var/www/vino-esvi && cd /var/www/vino-esvi\nnpm ci\nprintf \'DATABASE_URL=postgres://vino:MOTDEPASSE@127.0.0.1:5432/vino_esvi\\nADMIN_PIN=code-secret\\nADMIN_SECRET=chaine-aleatoire\\n\' > .env\nnpx drizzle-kit push\nnpm run build',
      },
      {
        id: "vps-3",
        title: "Maintenir l'application en vie",
        code:
          "sudo npm i -g pm2\npm2 start \"npm run start\" --name vino-esvi\npm2 save && pm2 startup",
      },
      {
        id: "vps-4",
        title: "Exposer en HTTPS",
        code:
          "# /etc/nginx/sites-available/vino-esvi\nserver {\n  server_name jeu.votre-domaine.com;\n  location / {\n    proxy_pass http://127.0.0.1:3000;\n    proxy_set_header Host $host;\n    proxy_set_header X-Forwarded-Proto $scheme;\n  }\n}\n# puis : sudo ln -s ... && sudo nginx -t && sudo systemctl reload nginx\n#        sudo certbot --nginx -d jeu.votre-domaine.com",
      },
      {
        id: "vps-5",
        title: "Vérifier pare-feu et santé",
        code:
          "sudo ufw allow 22 && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable\ncurl https://jeu.votre-domaine.com/api/health   # {\"ok\":true}\npm2 logs vino-esvi --lines 50",
      },
    ],
  },
  checklist: {
    title: "Checklist de mise en ligne (10 contrôles)",
    items: [
      "5 tables visibles dans Neon après le premier /api/health (création automatique).",
      "Variables DATABASE_URL, ADMIN_PIN et ADMIN_SECRET présentes sur Vercel.",
      ".env absent du dépôt GitHub.",
      "Build Vercel vert, sans avertissement bloquant.",
      "/api/health renvoie {\"ok\":true}.",
      "Accueil et /admin s'affichent en HTTPS.",
      "Connexion administrateur réussie avec le nouveau code.",
      "Parcours complet testé sur téléphone : choix du groupe, réponse, cagnotte, pause.",
      "Comptes de démonstration supprimés, date de fin de campagne enregistrée.",
      "Sauvegardes de la base activées et liens WhatsApp envoyés depuis le domaine définitif.",
    ],
  },
};

/* ------------------------------------------------------------------ */
/* 3. TEST LOCAL                                                       */
/* ------------------------------------------------------------------ */

export const localTab: GuideTab = {
  id: "local",
  label: "Test local",
  icon: "💻",
  title: "Tester le jeu sur votre ordinateur",
  subtitle: "Pour vérifier les règles et préparer une campagne avant la mise en ligne.",
  steps: [
    {
      id: "loc-1",
      title: "Installer Node.js et PostgreSQL",
      bullets: [
        "Node.js 20 ou plus (node -v pour vérifier).",
        "PostgreSQL 14 ou plus installé et démarré (psql --version).",
        "Créer la base : createdb app_db (ou via pgAdmin).",
      ],
    },
    {
      id: "loc-2",
      title: "Installer le projet",
      code: "cd vino-esvi\nnpm install",
    },
    {
      id: "loc-3",
      title: "Créer le fichier .env à la racine",
      code:
        "DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db\nADMIN_PIN=gloire2026\nADMIN_SECRET=une-chaine-aleatoire-longue",
    },
    {
      id: "loc-4",
      title: "Créer les tables",
      code: "npx drizzle-kit push",
    },
    {
      id: "loc-5",
      title: "Démarrer et ouvrir le jeu",
      code:
        "npm run dev\n# Accueil        : http://localhost:3000\n# Démonstration  : http://localhost:3000/play/demo-vino-esvi-2026\n# Administration : http://localhost:3000/admin  (code gloire2026)",
      bullets: [
        "Le premier chargement crée la campagne, la banque de questions et 3 comptes de démonstration.",
        "Le jeu fonctionne aussi en mode production : npm run build puis npm run start.",
      ],
    },
    {
      id: "loc-6",
      title: "Scénarios de test indispensables",
      bullets: [
        "Bonne réponse : la cagnotte reste STABLE (le montant initial ne peut pas augmenter).",
        "Mauvaise réponse : −1 000 F. Chaque partie inclut d'office 5 questions bonus (25→30, 50→55, 75→80, 100→105).",
        "Ne pas répondre pendant 25 s : la question est comptée fausse.",
        "5 réponses : l'écran « pause ou continuer » apparaît.",
        "7 bonnes réponses consécutives : 2 grâces offertes, UNIQUEMENT aux essais 10, 11 et 12 (les autres essais ne sont plus concernés).",
        "Fin de campagne (par groupe, seuils d'erreurs du meilleur essai : 100 000→≥50, 75 000→≥37, 50 000→≥25, 25 000→≥12 ⇒ moyenne des 3 essais du groupe, essais manquants = 0 ; sinon meilleur montant). Total des groupes × palier : 12 essais = ×100 % + félicitations/cantiques ; 10-11 = ×40 % ; 8-9 = ×35 % ; 6-7 = ×32 % ; 4-5 = ×30 % ; 2-3 = ×25 % ; 1 seul = 0.",
        "Après campagne : section « Rappel WhatsApp » pour les participants < 12 essais, avec le message d'interpellation spirituelle (Proverbes 9:10) à envoyer par lien wa.me.",
        "Récompenses : à la clôture, le menu « 🏆 Récompenses » liste automatiquement les gagnants (montant officiel du bilan). Par gagnant : choisir la compagnie (WU/MoneyGram/Ria/autre → seuls ses champs s'affichent), renseigner le bénéficiaire exact et un verset personnel, puis « GÉNÉRER LE LIEN DE RÉCOMPENSE » (lien unique /recompense/<token>, copier + WhatsApp préparés), puis « Transmission de la récompense ». L'application ne transfère pas d'argent.",
        "3 essais maximum par groupe : une 4e tentative dans le même montant est refusée et propose de choisir un autre groupe. Tout 4e essai déjà enregistré est annulé automatiquement au démarrage, avec un message affiché au participant.",
        "Difficulté progressive : essai 1 du groupe → questions « moyenne », essai 2 → « profonde », essai 3 → « exigeante » (vérifiable dans le niveau des questions servies).",
        "Meilleur montant : affiché à côté du nombre d'essais (participant) et à côté du cumulé (admin). −50 % à 12 essais, −15 % sous 6 essais.",
        "Migration : au démarrage, les cagnottes des parties de niveau 1 (1er essai du groupe, écoulées ou en cours) sont recalculées selon la règle en vigueur.",
        "12 essais : message de blocage de 40 jours.",
        "Fin de campagne : mettre une date passée dans /admin puis retenter une partie.",
      ],
      code:
        '# Forcer une pause dépassée pour tester la fermeture :\npsql "$DATABASE_URL" -c "update games set status=\'paused\', pause_until=now() - interval \'1 minute\' where id=(select max(id) from games);"\n# Recharger la page du jeu : la partie doit apparaître fermée.',
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4. DÉPANNAGE                                                        */
/* ------------------------------------------------------------------ */

export const troubleshooting: {
  problem: string;
  cause: string;
  fix: string;
}[] = [
  {
    problem: "Le build échoue : « DATABASE_URL is required »",
    cause: "La variable n'est pas définie dans Vercel (ou seulement en Preview).",
    fix: "Ajouter DATABASE_URL pour Production et Preview, puis relancer le déploiement.",
  },
  {
    problem: "Erreur 500 : « relation participants does not exist »",
    cause: "Les tables n'ont pas été créées sur la base de production.",
    fix: "Exécuter DATABASE_URL=\"...production...\" npx drizzle-kit push puis redéployer.",
  },
  {
    problem: "/admin redirige sans cesse vers la connexion",
    cause: "Le cookie de session est refusé : site ouvert en HTTP, ou ADMIN_SECRET modifié.",
    fix: "Toujours utiliser HTTPS et redéployer après tout changement de ADMIN_PIN / ADMIN_SECRET.",
  },
  {
    problem: "Le code administrateur est refusé",
    cause: "ADMIN_PIN a changé dans Vercel mais le site n'a pas été redéployé.",
    fix: "Redéployer (Deployments → Redeploy) puis réessayer.",
  },
  {
    problem: "/admin s'ouvre sans demander le code",
    cause: "Session signée encore valide (cookie de 12 h encore présent dans ce navigateur).",
    fix: "C'est normal. Pour forcer la saisie du code : bouton « Verrouiller », navigation privée, autre navigateur, ou attendre 12 h. Vérifiez toutefois que ADMIN_PIN n'est plus la valeur par défaut en production.",
  },
  {
    problem: "Peut-on forcer le code à chaque visite ?",
    cause: "La session dure 12 h par défaut (constante ADMIN_SESSION_MS dans src/lib/admin-auth.ts).",
    fix: "Oui : réduisez ADMIN_SESSION_MS (ex. 0 = session navigateur uniquement) puis redéployez. Le bouton « Verrouiller » reste disponible à tout moment.",
  },
  {
    problem: "« Lien de jeu non reconnu »",
    cause: "Lien tronqué par WhatsApp, jeton régénéré, participant supprimé ou campagne clôturée.",
    fix: "Vérifier la fiche du participant, régénérer un lien si nécessaire, contrôler la date de fin.",
  },
  {
    problem: "Un participant est bloqué 40 jours",
    cause: "Les 12 essais sont épuisés.",
    fix: "Remettre ses essais depuis sa fiche, ou lancer une nouvelle campagne pour tous.",
  },
  {
    problem: "Une partie est marquée « fermée » sans avoir été terminée",
    cause: "La pause de 30 minutes est dépassée.",
    fix: "C'est le comportement prévu : l'essai est consommé. Remettre les essais si vous décidez de l'annuler.",
  },
  {
    problem: "Le bouton « Copier le lien » ne copie rien",
    cause: "Navigateur sans autorisation presse-papiers (contexte HTTP).",
    fix: "Le jeu affiche alors une fenêtre avec le lien à copier manuellement. Utiliser HTTPS en production.",
  },
  {
    problem: "Les liens envoyés ne fonctionnent plus après un changement de domaine",
    cause: "Les anciens liens pointent vers l'ancien domaine.",
    fix: "Régénérer les liens depuis les fiches participants et les renvoyer.",
  },
  {
    problem: "Le site se recharge mais rien ne change après une mise à jour",
    cause: "Ancien déploiement encore actif (cache navigateur ou build non promu).",
    fix: "Vercel → Deployments → Promote to Production, puis vider le cache du navigateur.",
  },
];
