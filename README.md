# Finiova — application de gestion financière personnelle

Finiova est une application web de gestion financière personnelle. Elle permet à un utilisateur de gérer ses transactions et les informations associées à ses clients et fournisseurs. Le projet comprend une interface web, une API REST et une base de données PostgreSQL.

## Fonctionnalités et composants

- **Frontend** : application React avec navigation via React Router et requêtes HTTP avec Axios.
- **Backend** : API REST Node.js/Express.
- **Authentification** : mots de passe hachés et jetons JWT.
- **Données** : PostgreSQL, avec données associées aux utilisateurs.
- **Transactions** : gestion des entrées et sorties, notamment avec catégories, dates et montants.
- **Gestion métier** : clients, fournisseurs, paiements et informations de budget selon les écrans de l’application.
- **Courriels** : configuration de l’envoi de courriels via Gmail/Nodemailer.

## Technologies

| Partie | Technologies |
|---|---|
| Interface web | React 18, JavaScript, Tailwind CSS, Axios |
| API | Node.js, Express.js |
| Base de données | PostgreSQL 16 |
| Authentification | JWT, bcryptjs |
| Conteneurs | Docker, Docker Compose |
| Déploiement/automatisation | Jenkins, Ansible, AWS EC2, Ubuntu, Nginx, Certbot |
| Tests | Node.js test runner, PostgreSQL, Docker Compose |

## Architecture du dépôt

```text
.
├── backend/                 # API Express, accès PostgreSQL, routes et tests
│   ├── routes/              # Routes de l’API
│   ├── middleware/          # Middleware du backend
│   ├── test/                # Tests unitaires et d’intégration
│   ├── .env.example         # Exemple de configuration locale du backend
│   └── package.json
├── frontend/                # Interface React
│   ├── src/                 # Composants et pages de l’application
│   ├── .env.example         # Exemple de configuration locale du frontend
│   └── package.json
├── ansible/                 # Playbooks et modèles de déploiement
├── ci/                      # Configuration PostgreSQL de test
├── docker-compose.yml       # Services de l’application
├── docker-compose.ci.yml    # Services de tests et de build CI
├── init.sql                 # Initialisation du schéma PostgreSQL pour Docker
└── Jenkinsfile              # Pipeline de tests et de déploiement
```

## Prérequis

Pour le développement local :

- Git
- Node.js et npm
- PostgreSQL 16 (ou Docker pour exécuter PostgreSQL)

Pour le lancement conteneurisé ou le déploiement :

- Docker Engine et Docker Compose v2
- Pour le déploiement automatisé : Jenkins, Ansible et accès configuré à l’instance EC2

## Démarrage local (sans Docker pour l’application)

### 1. Préparer PostgreSQL

Démarrez PostgreSQL, créez la base et chargez le schéma initial depuis la racine du dépôt :

```bash
createdb mon_budget
psql -d mon_budget -f init.sql
```

Adaptez la commande si votre configuration PostgreSQL exige un utilisateur ou un hôte explicite.

### 2. Configurer et démarrer l’API

Dans un premier terminal :

```bash
cd backend
cp .env.example .env
```

Modifiez `backend/.env` pour renseigner les identifiants PostgreSQL réels, un secret JWT aléatoire et, si nécessaire, les paramètres Gmail. Ne publiez jamais ce fichier ni de vrais secrets dans Git.

```bash
npm install
npm run dev
```

L’API écoute par défaut sur `http://localhost:4000`.

### 3. Configurer et démarrer l’interface

Dans un deuxième terminal :

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

La configuration d’exemple utilise `http://localhost:4000` comme adresse de l’API. Le serveur de développement React est généralement disponible sur `http://localhost:3000`.

## Démarrage avec Docker Compose

Le fichier `docker-compose.yml` démarre PostgreSQL, l’API et le frontend. À la racine du dépôt, créez un fichier `.env` non versionné avec les valeurs de votre environnement :

```dotenv
DB_PASSWORD=remplacer-par-un-mot-de-passe-fort
JWT_SECRET=remplacer-par-un-secret-aleatoire-long
DOMAIN=votre-domaine.example
GMAIL_USER=votre-adresse@gmail.com
GMAIL_APP_PASSWORD=votre-mot-de-passe-d-application
EMAIL_FROM=Finiova <votre-adresse@gmail.com>
```

Puis lancez les services :

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f
```

Dans cette configuration, le frontend et l’API sont liés à `127.0.0.1` sur le serveur et sont destinés à être publiés derrière Nginx avec le domaine et HTTPS configurés. PostgreSQL n’est pas publié directement sur un port de l’hôte. Le volume Docker `postgres_data` conserve les données lors du redémarrage ou de la recréation des conteneurs.

Pour arrêter les services sans supprimer les données :

```bash
docker compose down
```

**Attention :** `docker compose down --volumes` supprime aussi le volume de données PostgreSQL. Ne l’utilisez pas sur un environnement dont les données doivent être conservées.

## Variables de configuration

Le backend lit sa configuration dans l’environnement (fichier `backend/.env` en développement local) :

| Variable | Rôle |
|---|---|
| `PORT` | Port de l’API, par défaut `4000` |
| `NODE_ENV` | Environnement d’exécution |
| `CLIENT_ORIGIN` | Origine autorisée par CORS |
| `JWT_SECRET` | Secret de signature des jetons JWT — à garder privé |
| `DB_HOST`, `DB_PORT` | Hôte et port PostgreSQL |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Identifiants et nom de la base |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Identifiants d’envoi de courriels, si cette fonction est utilisée |
| `EMAIL_FROM` | Adresse d’expédition affichée |

Le frontend utilise `REACT_APP_API` pour déterminer l’URL de l’API. Voir `frontend/.env.example`.

## Tests et validation

Les commandes suivantes s’exécutent depuis la racine du dépôt et utilisent `docker-compose.ci.yml` :

```bash
docker compose -f docker-compose.ci.yml run --build --rm backend-unit
docker compose -f docker-compose.ci.yml run --build --rm backend-integration
docker compose -f docker-compose.ci.yml run --build --rm frontend-build
docker compose -f docker-compose.ci.yml down --volumes --remove-orphans
```

La dernière commande nettoie l’environnement de tests et ses volumes temporaires. Elle ne cible pas le fichier `docker-compose.yml` de production.

Les scripts backend équivalents, à exécuter depuis `backend/`, sont `npm test` et `npm run test:integration`.

## Déploiement et pipeline Jenkins

Le `Jenkinsfile` décrit le pipeline de CI/CD. Il exécute les tests backend, le build frontend et la validation syntaxique Ansible avant le déploiement. Le playbook `ansible/application.yml` récupère le code de la branche `dev`, crée le fichier d’environnement à partir des credentials Jenkins et reconstruit/redémarre les services Docker Compose sur EC2.

Le paramètre Jenkins `RUN_INFRASTRUCTURE` vaut `false` par défaut. Les étapes de préparation de l’instance EC2 et de configuration Nginx/HTTPS sont des opérations d’infrastructure : elles sont à exécuter lors de la configuration initiale ou lorsqu’une modification d’infrastructure le nécessite, plutôt qu’à chaque livraison applicative. Le playbook `ansible/health.yml` vérifie la disponibilité de l’API après le déploiement.

Les secrets et accès nécessaires (clé SSH, mot de passe de base, secret JWT, paramètres Gmail et éventuels accès AWS) doivent être configurés comme credentials Jenkins ou variables protégées, jamais inscrits en clair dans le dépôt.

## Sécurité et données

- Ne commitez aucun fichier `.env`, mot de passe, clé privée ou secret réel.
- Utilisez des secrets forts et uniques pour `JWT_SECRET` et PostgreSQL.
- Limitez l’accès SSH et aux interfaces d’administration aux adresses IP nécessaires.
- Sauvegardez PostgreSQL régulièrement et vérifiez que les sauvegardes peuvent être restaurées.
- `init.sql` initialise une nouvelle base. Pour les évolutions futures du schéma, appliquez les migrations prévues par le projet sans supprimer le volume de données.

## Dépannage rapide

- **Le backend ne démarre pas** : vérifiez `JWT_SECRET`, les variables `DB_*` et que PostgreSQL accepte les connexions.
- **Le frontend ne joint pas l’API** : vérifiez `REACT_APP_API` et que l’API écoute bien sur le port attendu.
- **Docker Compose signale une variable absente** : vérifiez le fichier `.env` situé à la racine pour le lancement Docker.
- **Le déploiement Ansible échoue** : vérifiez la connectivité SSH vers EC2, l’inventaire Jenkins et les credentials requis.
- **L’API publique ne répond pas** : vérifiez les conteneurs, les journaux (`docker compose logs`) et la configuration Nginx/HTTPS.
