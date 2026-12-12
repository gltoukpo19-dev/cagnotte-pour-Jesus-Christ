# Vino-Esvi — « Combien puis-je remporter pour Jésus Christ ? »

> **Auteur & concepteur du jeu : Guy Landry Toukpo**
> Édition Vino-Esvi — Vie Nouvelle, Espérance Vivante.

Jeu biblique (Android, tablette, ordinateur) — Next.js 16, PostgreSQL, Drizzle ORM.
Les participants entrent **uniquement** par un lien personnel envoyé sur WhatsApp.
L'administration est séparée et protégée par un code PIN.

---

## 0. Accès rapides

| Accès | Adresse / valeur |
| --- | --- |
| Site public | `/` |
| Participant de démonstration | `/play/demo-vino-esvi-2026` |
| Administration | `/admin` |
| Code administrateur local | `gloire2026` (variable `ADMIN_PIN`) |
| Santé de l'application | `/api/health` → `{"ok":true}` |
| Procédures intégrées | `/admin/guide` (3 onglets + dépannage) |

---

## 1. PROCÉDURE ADMINISTRATEUR — étape par étape

> Objectif : créer les participants, leur envoyer un lien personnel, suivre leurs parties,
> ouvrir une nouvelle campagne. Tout se fait depuis `/admin`.

### Étape 1 — Se connecter
1. Ouvrir `https://votre-domaine/admin`.
2. Saisir le code `ADMIN_PIN`. En local : `gloire2026`.
3. La session dure 12 h. Le bouton **Déconnexion** la ferme.
4. Ne jamais communiquer l'adresse `/admin` ni le code aux participants.

### Étape 2 — Paramétrer la campagne
Tableau de bord → carte **« Calendrier & paramètres de la campagne »**.
1. **Nom de la campagne** (ex. « Campagne Vino-Esvi — Pâques 2026 »).
2. **Date et heure de fin des 12 parties** (heure d'Abidjan / GMT). Après cette date, aucune
   nouvelle partie n'est acceptée.
3. **Essais par participant** : 12 (les 12 tribus d'Israël).
4. **Durée de pause** : 30 minutes.
5. Cliquer sur **« Enregistrer les paramètres »**.
   Une partie déjà ouverte peut toujours être terminée après la date de fin.

### Étape 3 — Enregistrer un participant
Carte **« Enregistrer un participant »** :
1. **Nom**, **Prénom(s)**, **Numéro WhatsApp** au format international (`+225 07 00 00 00 00`).
2. Note interne facultative (église, ville…).
3. **« Enregistrer et générer le lien »** : le lien personnel apparaît immédiatement.
4. Le compteur « Participants » se met à jour.

> Un lien = une personne. Ne jamais prêter le même lien à deux participants :
> essais et cagnottes seraient mélangés.

### Étape 4 — Envoyer le lien sur WhatsApp
Dans la liste des participants, chaque ligne possède deux actions :
1. **WhatsApp** : ouvre la conversation du numéro avec un message pré-rempli contenant le lien.
2. **Copier le lien** : copie l'adresse `/play/…` (si le presse-papiers est bloqué, une fenêtre
   affiche le lien à copier).
3. Ouvrir la fiche du participant → **« Marquer le lien comme envoyé »** (horodatage de suivi).

Le lien est **valable pour 12 parties**. En cas de perte ou de fuite : fiche → **« Générer un
nouveau lien »** (l'ancien est invalidé).

### Étape 5 — Suivre les participants
Le tableau central affiche :
- **Groupes choisis** : montants joués et essais utilisés (ex. `25 000 F · 2/3`).
- **Essais** : consommés sur 12, restants, ou blocage 40 jours avec la date de retour.
- **Dernière partie** : cagnotte, date, statut (en cours / pause / terminée / fermée).
- Barre de recherche : nom, prénom, numéro ou code du lien.
- Bandeau **« Dernières réponses »** : juste / erreur / temps écoulé.

### Étape 6 — Consulter un groupe de montant
1. Cliquer sur une des 4 colonnes colorées (25 000, 50 000, 75 000, 100 000 F).
2. La page du groupe liste chaque participant ayant joué et ses résultats.
3. Ouvrir une ligne : chaque question répondue, la réponse donnée, la bonne réponse,
   le verdict, le temps et l'impact en FCFA (mention « grâce » si aucune perte).

### Étape 7 — Gérer une fiche participant
`/admin/participants/<id>` :
- Modifier nom/prénom/WhatsApp/note → **Enregistrer la fiche**.
- **Remettre les 12 essais** : essais à zéro + blocage de 40 jours levé (individuel).
- **Générer un nouveau lien** si le précédent est compromis.
- **Marquer le lien comme envoyé**.
- **Supprimer le participant** : fiche + historique (définitif).
- Section **« Parties et réponses »** : détail complet de chaque essai.

### Étape 8 — Ouvrir de nouvelles parties
Tableau de bord → **« Ouvrir de nouvelles parties »** → **« Remettre les 12 essais à tous »**.
- Rend 12 essais à tous, lève les blocages, remet les compteurs de groupe (3 essais) à zéro.
- L'historique et les cagnottes déjà affichées restent consultables.
- La nouvelle date de fin est fixée à 45 jours, puis modifiable dans le calendrier.
- Action irréversible : vérifier avant de confirmer.

### Étape 9 — Gérer la banque de questions
`/admin/questions` :
- Compteurs par catégorie : réflexion, verset, image.
- **Activer / Désactiver** une question (sans la supprimer).
- **Ajouter** : catégorie, référence biblique, question, 4 propositions, bonne réponse,
  explication, URL d'image facultative.
- Une question servie ne revient jamais pour le même participant ; les propositions sont
  mélangées à chaque partie. Garder ≥ 105 questions actives pour les gros joueurs (100 + 5 bonus).

### Étape 10 — Routine et sécurité
- Chaque jour : vérifier les parties en cours et les blocages.
- Chaque nouveau participant : fiche → lien → envoi WhatsApp → marqué comme envoyé.
- Avant chaque vague : vérifier nom de campagne et date de fin.
- **Sécurité** : `ADMIN_PIN` long et unique, jamais partagé ; `/admin` confidentiel.
- **Sauvegarde** : activer les sauvegardes automatiques de la base chez l'hébergeur.
- Supprimer les comptes de démonstration avant la vraie campagne.

### Règles à rappeler aux participants
| Règle | Valeur |
| --- | --- |
| Groupes | 25 000 / 50 000 / 75 000 / 100 000 FCFA → **30 / 55 / 80 / 105 questions** (base + 5 bonus) |
| Changement de groupe | **3 essais maximum par groupe** ; une 4ᵉ tentative dans ce montant est refusée et propose de choisir un autre groupe. Tout 4ᵉ essai déjà enregistré est **annulé automatiquement** au démarrage (partie supprimée, essai non décompté) et le participant en est informé |
| Bonne / mauvaise réponse | **stable** (jamais augmentée) / −1 000 F |
| Grâce | 7 bonnes réponses consécutives = 2 erreurs sans perte, **uniquement aux essais 10, 11 et 12** |
| Bilan de fin de campagne | Par groupe : si le meilleur essai (des 3) a des erreurs ≥ seuil (100 000→50, 75 000→37, 50 000→25, 25 000→12) ⇒ moyenne des 3 essais du groupe (manquants = 0), sinon meilleur montant. Total des groupes × palier d'essais : 12 tribus = ×100 % + félicitations & cantiques ; 10–11 = ×40 % ; 8–9 = ×35 % ; 6–7 = ×32 % ; 4–5 = ×30 % ; 2–3 = ×25 % ; 1 seul = 0 |
| Rappel WhatsApp | Après campagne, l'admin envoie aux participants < 12 essais le message d'interpellation spirituelle (Proverbes 9:10) via un lien wa.me généré dans le tableau de bord |
| Image des questions | Admin → Banque de questions → catégorie « Image à identifier » → envoyer un fichier (embarqué en data-URI, affiché partout) ou coller une URL |
| Questions bonus | **5 questions bonus incluses d'office** dans chaque partie (25→30, 50→55, 75→80, 100→105) |
| Banque de questions | Suivi individuel par participant. **Cycle 1** : tant qu'une question inédite existe, seules des questions jamais vues sont servies (aucune reformulation). **Cycle 2+** (banque entièrement utilisée auprès du participant) : les anciennes reviennent sous des reformulations renouvelées (4 amorces selon le numéro de cycle, propositions remélangées), même fondement biblique et même bonne réponse. Jamais deux fois la même question dans une même partie. |
| Logo | **Crucifix en SVG inline** (`src/components/CrucifixLogo.tsx`) : aucun fichier externe, rendu garanti partout. Fond du héros en SVG (`HeroGlow`), images des questions embarquées en data-URI (`src/lib/question-pools/images.ts`) |
| Difficulté progressive | Par groupe : essai 1 = fondation (niveau « moyenne »), essai 2 = approfondi (« profonde »), essai 3 = exigeant (« exigeante ») |
| Meilleur montant | Affiché après le nombre d'essais (participant) et à côté du cumulé (admin). **Ajustements : −50 % si 12 essais atteints, −15 % si moins de 6 essais** |
| Migration niveau 1 | Au démarrage, les cagnottes des parties de niveau 1 (1ᵉʳ essai du groupe, écoulées ou en cours) sont recalculées selon la règle en vigueur (jamais au-dessus du montant initial) |
| Chrono | 25 secondes par question |
| Pause | Proposée toutes les 5 questions, 30 minutes maximum |
| Essais | 12 essais ; épuisés ⇒ blocage 40 jours |
| Fin | Date de fin fixée par l'administrateur |

---

## 2. TESTER EN LOCAL

1. **Pré-requis** : Node.js 20+, PostgreSQL 14+ (`createdb app_db`).
2. **Installer** :
   ```bash
   npm install
   ```
3. **`.env` à la racine** :
   ```env
   DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
   ADMIN_PIN=gloire2026
   ADMIN_SECRET=une-chaine-aleatoire-longue
   ```
4. **Créer les tables** :
   ```bash
   npx drizzle-kit push
   ```
5. **Lancer** :
   ```bash
   npm run dev
   # Accueil        http://localhost:3000
   # Démonstration  http://localhost:3000/play/demo-vino-esvi-2026
   # Administration http://localhost:3000/admin
   ```
   Le premier chargement initialise la campagne, les ~97 questions et 3 comptes de démonstration.
6. **Scénarios à tester** : bonne/mauvaise réponse, chrono 25 s, pause après 5 questions,
   7 bonnes réponses → 2 grâces, verrouillage du groupe à 3 essais, blocage à 12 essais.
   ```bash
   # Forcer une pause dépassée
   psql "$DATABASE_URL" -c "update games set status='paused', pause_until=now() - interval '1 minute' where id=(select max(id) from games);"
   ```
7. **Vérifications avant livraison** :
   ```bash
   npx next typegen
   npm exec tsc -- --noEmit
   npm run build
   npm run start
   ```

---

## 3. METTRE EN LIGNE SANS ERREUR — Vercel + PostgreSQL

### Étape 1 — Pré-requis
Compte GitHub, compte Vercel, base PostgreSQL managée (Neon, Supabase, Railway, Render),
Node.js 20+ local, domaine facultatif.

> Fixez le domaine définitif **avant** l'envoi des liens : changer de domaine invalide les liens.

### Étape 2 — Valider en local
```bash
npm install
npx drizzle-kit push
npm run build
npm run start
# http://localhost:3000/api/health -> {"ok":true}
```

### Étape 3 — Créer la base de production
Créer un projet PostgreSQL, copier la chaîne de connexion complète :
```
postgresql://utilisateur:motdepasse@hote:5432/base?sslmode=require
```

### Étape 4 — Créer les tables sur la base de production
```bash
DATABASE_URL="postgresql://utilisateur:motdepasse@hote:5432/base?sslmode=require" npx drizzle-kit push
```
Vérifier dans l'éditeur SQL : `settings`, `participants`, `questions`, `games`, `game_questions`.

### Étape 5 — Publier le code sur GitHub
```bash
git init
git add .
git status            # .env NE DOIT PAS apparaître
git commit -m "Jeu Vino-Esvi prêt pour la production"
git branch -M main
git remote add origin https://github.com/<compte>/<depot>.git
git push -u origin main
```
Le `.gitignore` fourni exclut `.env`, `node_modules`, `.next`.
Si `.env` a déjà été suivi : `git rm --cached .env` puis recommit.

### Étape 6 — Importer sur Vercel
Vercel → **Add New → Project → Import Git Repository** → choisir le dépôt.
Framework : **Next.js** · Build : `npm run build` · Install : `npm install`.
**Ne pas déployer tout de suite** : passer à l'étape 7.

### Étape 7 — Variables d'environnement (AVANT le build)
```bash
openssl rand -hex 32   # valeur pour ADMIN_SECRET
```
Vercel → Settings → Environment Variables (Production **et** Preview) :

| Variable | Valeur |
| --- | --- |
| `DATABASE_URL` | chaîne PostgreSQL de production |
| `ADMIN_PIN` | votre code administrateur long et unique |
| `ADMIN_SECRET` | chaîne aléatoire longue |

> Sans `DATABASE_URL` au moment du build, la compilation échoue : « DATABASE_URL is required ».

### Étape 8 — Déployer et vérifier
```bash
curl https://votre-domaine/api/health   # {"ok":true}
```
Vérifier ensuite : accueil avec les 4 colonnes, `/admin` affiche la connexion.

### Étape 9 — Recette en ligne
1. Connexion `/admin` avec le code définitif.
2. Créer un participant de test (votre numéro), copier son lien.
3. Sur téléphone : choisir 25 000 F, répondre à 5 questions, vérifier que la cagnotte reste stable si juste et baisse de 1 000 F si erreur, puis le choix pause.
4. Vérifier les réponses dans le groupe 25 000 et dans la fiche du participant.
5. Recharger en cours de partie : la partie reprend sans perte.
6. Supprimer le participant de test.

### Étape 10 — Sécuriser et ouvrir la campagne
- `ADMIN_PIN` et `ADMIN_SECRET` définitifs → **Redeploy**.
- Supprimer les participants de démonstration.
- Enregistrer nom de campagne + date de fin.
- Créer les participants réels et envoyer chaque lien individuellement.
- Activer les sauvegardes automatiques de la base.

### Étape 11 — Domaine personnalisé
Vercel → Settings → Domains → Add (ex. `jeu.vino-esvi.org`), puis chez le registrar :
`CNAME` vers `cname.vercel-dns.com` (ou `A` pour un domaine racine).
Attendre « Valid Configuration » + certificat HTTPS. Tester un lien `/play/…` sur le domaine final.
Si le domaine change après envoi : régénérer les liens depuis les fiches.

### Étape 12 — Mises à jour
```bash
git add . && git commit -m "Mise à jour" && git push
# puis vérifier /api/health
```
- Changement de schéma : `npx drizzle-kit push` **avant** de déployer le code.
- Retour arrière : Vercel → Deployments → déploiement précédent → **Promote to Production**.

### Variante VPS (Nginx + pm2 + PostgreSQL)
```bash
sudo apt update && sudo apt install -y nodejs npm postgresql nginx git
sudo -u postgres createuser vino --pwprompt
sudo -u postgres createdb vino_esvi -O vino

git clone <votre-depot> /var/www/vino-esvi && cd /var/www/vino-esvi
npm ci
cat > .env <<'ENV'
DATABASE_URL=postgres://vino:MOTDEPASSE@127.0.0.1:5432/vino_esvi
ADMIN_PIN=code-secret
ADMIN_SECRET=chaine-aleatoire
ENV
npx drizzle-kit push && npm run build
sudo npm i -g pm2 && pm2 start "npm run start" --name vino-esvi && pm2 save && pm2 startup
```
Nginx (`/etc/nginx/sites-available/vino-esvi`) :
```nginx
server {
  server_name jeu.votre-domaine.com;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```
```bash
sudo ln -s /etc/nginx/sites-available/vino-esvi /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d jeu.votre-domaine.com
sudo ufw allow 22 && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable
curl https://jeu.votre-domaine.com/api/health
```

---

## 4. CHECKLIST DE MISE EN LIGNE

- [ ] 5 tables visibles dans Neon après le premier `/api/health` (création automatique)
- [ ] Variables `DATABASE_URL`, `ADMIN_PIN`, `ADMIN_SECRET` présentes sur Vercel
- [ ] `.env` absent du dépôt GitHub
- [ ] Build Vercel vert
- [ ] `/api/health` renvoie `{"ok":true}`
- [ ] Accueil et `/admin` accessibles en HTTPS
- [ ] Connexion administrateur avec le nouveau code
- [ ] Parcours complet testé sur téléphone (groupe, réponse, cagnotte, pause)
- [ ] Comptes de démonstration supprimés, date de fin enregistrée
- [ ] Liens WhatsApp envoyés depuis le domaine définitif

---

## 5. DÉPANNAGE

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| Build : « DATABASE_URL is required » | variable absente sur Vercel | ajouter `DATABASE_URL` (Production + Preview) puis redéployer |
| Erreur 500 : `relation "participants" does not exist` | tables non créées en production | `DATABASE_URL="…prod…" npx drizzle-kit push` |
| `/admin` redirige sans cesse | cookie refusé (HTTP) ou `ADMIN_SECRET` changé | utiliser HTTPS et redéployer après changement |
| `/admin` s'ouvre **sans** demander le code | session signée de 12 h encore valide dans ce navigateur — c'est normal | « Verrouiller » (déconnexion), navigation privée, ou attendre l'expiration (voir le bandeau « Session jusqu'à… »). Réduire `ADMIN_SESSION_MS` dans `src/lib/admin-auth.ts` pour des sessions plus courtes |
| Code administrateur refusé | `ADMIN_PIN` modifié sans redéploiement | Vercel → Redeploy |
| « Lien de jeu non reconnu » | lien tronqué, jeton régénéré, campagne clôturée | vérifier la fiche, régénérer le lien, contrôler la date de fin |
| Participant bloqué | 12 essais épuisés | remettre ses essais ou lancer une nouvelle campagne |
| Partie « fermée » | pause de 30 min dépassée (comportement prévu) | remettre les essais si vous décidez d'annuler l'essai |
| « Copier le lien » inactif | presse-papiers bloqué en HTTP | le lien s'affiche dans une fenêtre ; utiliser HTTPS |
| Anciens liens inopérants | changement de domaine | régénérer et renvoyer les liens |
| Mise à jour invisible | ancien build actif | Promote to Production + vider le cache |

---

## 6. VARIABLES D'ENVIRONNEMENT

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `DATABASE_URL` | Oui (avant le build) | connexion PostgreSQL |
| `ADMIN_PIN` | Oui en production | code d'accès `/admin` |
| `ADMIN_SECRET` | Recommandé | signature du cookie administrateur |

Un modèle est fourni dans `.env.example`.

---

## 7. ARCHITECTURE

```
src/
  app/
    page.tsx                     accueil public
    play/[token]/page.tsx        espace participant
    admin/login/page.tsx         connexion administrateur
    admin/(dash)/                tableau de bord, participants, groupes, questions, guide
    admin/actions.ts             actions serveur authentifiées
    api/game/route.ts            API du jeu (state, start, answer, pause, resume, continue)
    api/health/route.ts          vérification base + serveur
  components/                    UI participant (jeu) et administration
  db/schema.ts                   tables Drizzle
  lib/
    game-engine.ts               règles du jeu (source de vérité, côté serveur)
    question-pools/              banque de questions (réflexion, versets, images)
    guides.ts                    contenu des procédures affichées dans /admin/guide
    seed.ts                      initialisation idempotente
    constants.ts                 groupes, règles, tribus
```

**Anti-triche** : minutes, chrono, bonnes réponses, essais, pauses et cagnottes sont calculés côté
serveur ; le navigateur ne reçoit jamais la bonne réponse avant validation.

---

## 8. Auteur

**Guy Landry Toukpo** — auteur et concepteur du jeu Vino-Esvi
« Combien puis-je remporter pour Jésus Christ ? ».

- Conception du règlement (12 essais / 12 tribus, grâces, pauses, campagnes).
- Conception et validation de la banque de questions bibliques.
- Signature présente dans l'interface : page d'accueil (section « L'auteur »),
  pied de page du jeu, espace administrateur, métadonnées HTML et données structurées SEO.

> Citation : « Que tout ce qui respire loue l'Éternel ! » — Psaume 150:6

© Vino-Esvi — Vie Nouvelle, Espérance Vivante. Tous droits réservés.

---

## 9. Session administrateur — pourquoi le code n'est pas redemandé ?

**Oui, c'est normal.** Après une saisie correcte du code, le serveur pose un
cookie de session **signé (HMAC)** valable **12 heures** dans votre navigateur.
Pendant cette période, rouvrir `/admin` (ou `/admin/login`) ne redemande pas
le code. Vérifié en conditions réelles :

| Situation | Résultat |
| --- | --- |
| Sans cookie | redirection vers `/admin/login` (le code est demandé) |
| Cookie valide | accès direct au tableau de bord, bandeau « Session jusqu'à… » |
| Cookie de plus de 12 h | refusé côté serveur → code redemandé (expiration vérifiée par la signature) |
| Cookie modifié/falsifié | refusé (HMAC invalide) |

Pour forcer la saisie du code : bouton **« Verrouiller »** (supprime la session),
navigation privée, autre navigateur, ou attendre l'expiration.
Pour des sessions plus courtes : réduire `ADMIN_SESSION_MS` dans
`src/lib/admin-auth.ts` puis redéployer.

**⚠️ Important en production** : définissez `ADMIN_PIN` (code long et unique) et
`ADMIN_SECRET` (chaîne aléatoire, `openssl rand -hex 32`). Sans `ADMIN_SECRET`,
la clé de signature dérive du code PIN : avec les valeurs par défaut connues,
une session pourrait être forgée sans voir le formulaire. Le serveur affiche
un avertissement rouge dans ses logs au démarrage si ces variables manquent
en production.

---

## 10. Distribution des récompenses (à la clôture de chaque campagne)

À la date de clôture, un bouton **🏆 Récompenses** apparaît dans le menu admin.
- **Liste automatique des gagnants** : participants ayant joué pendant la campagne et dont le montant officiel (bilan de fin de campagne) est > 0 — nom, prénom, WhatsApp, montant, statut. Aucun montant n'est ressaisi.
- **Par gagnant** : choix de la compagnie (Western Union, MoneyGram, Ria, autre) → seuls les champs exigés par cette compagnie s'affichent (MTCN / Order Number / PIN Ria / code de retrait, expéditeur, montant, devise, pays d'envoi et de retrait) + nom du bénéficiaire exact.
- **« 🔗 GÉNÉRER LE LIEN DE RÉCOMPENSE »** : enregistre le transfert, génère un **lien individuel unique** (`/recompense/<token>`), associé à la campagne clôturée, avec date ; boutons Copier + message WhatsApp préparé.
- **« 📨 Transmission de la récompense »** : marque la récompense transmise.
- **Fiche publique** `/recompense/<token>` (lien privé, 404 si token inconnu, jamais d'accès croisé) : campagne + dates, remerciements, verset du ministère (1 Pierre 1:3), **verset biblique personnalisé par gagnant**, montant, détails du transfert, instructions de retrait, mot pour la prochaine campagne. L'application ne fait aucun transfert d'argent.
