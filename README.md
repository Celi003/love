# Shoot.love 💘

Plateforme web pour envoyer des déclarations (amour, amitié, excuses, anniversaire…)
de manière originale et interactive.

## 🚀 Fonctionnalités

- **14 templates uniques** : Game Over, Playlist Feelings, Swipe Right IRL, Chat Simulation,
  Graffiti Digital, Quick Vibe, Bestie Alert, Scuse Me, Compliment Pro, Truth or Dare,
  Birthday Hype, Ticket à gratter
- **Édition Fêtes** (du 1er décembre au 10 janvier) : Boule à neige (Noël) et Minuit pile
  (Nouvel An). Hors saison, ils disparaissent du choix mais les déclarations déjà envoyées
  restent lisibles. Fenêtres réglables dans `src/utils/seasons.js`
- **Personnalisation** : message (avec amorces suggérées), musique (bibliothèque ou lien YouTube), emojis
- **Anonymat réel** : l'identité est filtrée **côté serveur**, pas seulement masquée dans l'UI
- **Mécaniques virales** : mode Teaser, Secret Match, défi 24h, réactions rapides, thread de réponses
- **Paiement** : LeekPay (200 F CFA), créé et confirmé côté serveur
- **Multi-canal** : SMS automatique (TextBee), email ou lien à partager
- **Envoi programmé** : tout de suite, à Noël ou au Nouvel An à minuit pile, ou à
  une date choisie. Avant l'heure, le lien affiche un compte à rebours
- **Réponse gratuite** : le destinataire répond sans payer
- **Suivi expéditeur** : ouverture, nombre de vues, réponse

## 📋 Prérequis

- Node.js 18+ et npm
- Le backend Django (dossier `../shoot`) démarré
- Un compte LeekPay ([leekpay.me](https://www.leekpay.me)) pour encaisser les paiements
  (les clés se configurent côté backend)

## 🛠️ Installation

```bash
npm install
cp .env.example .env   # puis remplir les valeurs
npm run dev
```

L'application est servie sur `http://localhost:5173`.

### Variables d'environnement

Voir `.env.example`. Les variables `VITE_*` sont **exposées au navigateur** :
n'y placer aucun secret.

| Variable | Rôle |
|---|---|
| `VITE_API_URL` | URL de l'API Django |
| `VITE_APP_URL` | URL publique de l'app |

Aucune variable de paiement ici : les clés LeekPay vivent côté backend
(`shoot/.env`), le frontend ne reçoit qu'une URL de paiement à ouvrir.

## 🧪 Tests

```bash
npm test          # une passe
npm run test:watch
```

## 📦 Build

```bash
npm run build     # sortie dans dist/
```

## 🏗️ Architecture

```
src/
├── assets/          # CSS global + design system (Tailwind @layer)
├── components/
│   ├── common/      # Button, Input, Modal, Toast, AudioPlayer, StatsPanel
│   ├── creator/     # Les 5 étapes de création
│   ├── layout/      # Header, Footer
│   └── templates/   # Les 14 templates, registry.js (chargement à la demande)
│                    # et effects/ (neige, feu d'artifice, pellicule à gratter)
├── composables/     # useCanvasStage (canvas HiDPI + boucle), useReducedMotion
├── pages/           # Home, CreateDeclaration, ViewDeclaration
├── router/          # Vue Router
├── services/        # api.js (Django), payment.js (LeekPay via le backend)
├── stores/          # Pinia (déclaration en cours + brouillon persistant)
└── utils/           # constants, validation, formatters, stats
```

## 💳 Flux de paiement

L'ordre est important : la déclaration doit exister **avant** le paiement pour que
LeekPay puisse la confirmer.

1. La déclaration est créée en base avec `payment_status = 'pending'`
2. Le frontend appelle `POST /api/payments/leekpay/checkout/` (avec son `owner_token`)
   et reçoit une `paymentUrl` — la clé secrète LeekPay ne quitte jamais le backend
3. Redirection pleine page vers `paymentUrl` (LeekPay refuse d'être affiché en iframe)
4. LeekPay appelle `POST /api/payments/leekpay/webhook/` ; le backend relit le
   statut auprès de l'API LeekPay, passe la déclaration à `paid` et notifie le
   destinataire
5. Au retour sur `/create`, le frontend appelle `POST /api/payments/leekpay/verify/`
   comme filet de sécurité si le webhook n'est pas arrivé
6. `GET /api/declarations/:id/` renvoie **402** tant que le paiement n'est pas confirmé

En développement, laisser `LEEKPAY_SECRET_KEY` vide et mettre
`ALLOW_UNVERIFIED_PAYMENTS=True` côté backend : le tunnel est court-circuité.

## 🔒 Anonymat & confidentialité

Le masquage de l'identité **n'est pas** une affaire de frontend : le serializer
retire `sender_name` de la réponse HTTP tant que l'identité ne doit pas être
révélée (anonyme non révélé, ou teaser non déclenché). `sender_email`,
`sender_phone` et `recipient_contact` ne sont jamais exposés publiquement.

L'API publique est limitée à `create` + `retrieve` : pas de `list` (elle
exposerait toutes les déclarations), ni de `update`/`destroy`.

Le suivi expéditeur (`/status/`) exige le `ownerToken` renvoyé à la création.

## 🎨 Design system

Couleurs et polices dans `tailwind.config.js`. Conventions dans `src/assets/main.css` :

- `.card` : carte **statique** (aucun effet de survol)
- `.card-interactive` : à ajouter uniquement sur les cartes réellement cliquables
- `.text-gradient` : à réserver au titre principal et à un chiffre clé par écran
- Focus visible clavier géré globalement via `:focus-visible`
- `prefers-reduced-motion` respecté (les animations infinies sont neutralisées)

## 📱 Responsive

Mobile-first : la valeur de base cible le mobile, `sm:` / `md:` agrandissent.
Les 14 templates sont testés jusqu'à 360px de large : c'est l'écran que voit
le destinataire, il est prioritaire.

## ♿ Accessibilité

- Libellés `aria-label` sur les boutons sans texte
- Emojis décoratifs en `aria-hidden`
- Modale : `role="dialog"`, fermeture par Échap, focus piégé et restitué
- Lien d'évitement « Aller au contenu »
- Contrastes : texte secondaire en `text-gray-400` minimum

Une validation WCAG complète nécessite des tests manuels avec technologies
d'assistance et une revue par un expert accessibilité.

## 🚢 Déploiement

### Vercel (frontend)

1. Connecter le repo
2. Configurer les variables d'environnement
3. `vercel.json` gère déjà les rewrites SPA et le cache des assets

### Backend

Voir `../shoot/README.md`.

## 📄 Licence

MIT

## 💬 Support

infinitysoft074@gmail.com
