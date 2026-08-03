# Shoot.love 💘

Plateforme web pour envoyer des déclarations (amour, amitié, excuses, anniversaire…)
de manière originale et interactive.

## 🚀 Fonctionnalités

- **11 templates uniques** : Game Over, Playlist Feelings, Swipe Right IRL, Chat Simulation,
  Graffiti Digital, Quick Vibe, Bestie Alert, Scuse Me, Compliment Pro, Truth or Dare, Birthday Hype
- **Personnalisation** : message (avec amorces suggérées), musique (bibliothèque ou lien YouTube), emojis
- **Anonymat réel** : l'identité est filtrée **côté serveur**, pas seulement masquée dans l'UI
- **Mécaniques virales** : mode Teaser, Secret Match, défi 24h, réactions rapides, thread de réponses
- **Paiement** : MoneyFusion (200 F CFA), confirmé par webhook côté serveur
- **Multi-canal** : WhatsApp, email ou lien à partager
- **Réponse gratuite** : le destinataire répond sans payer
- **Suivi expéditeur** : ouverture, nombre de vues, réponse

## 📋 Prérequis

- Node.js 18+ et npm
- Le backend Django (dossier `../shoot`) démarré
- Un compte MoneyFusion pour encaisser les paiements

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
| `VITE_MONEYFUSION_API_URL` | URL de paiement. **Vide en dev** → paiement court-circuité |
| `VITE_PAYMENT_WEBHOOK_URL` | URL publique du webhook de confirmation |
| `VITE_APP_URL` | URL publique de l'app |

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
│   └── templates/   # Les 11 templates de déclaration
├── pages/           # Home, CreateDeclaration, ViewDeclaration
├── router/          # Vue Router
├── services/        # api.js (Django), payment.js (MoneyFusion)
├── stores/          # Pinia (déclaration en cours + brouillon persistant)
└── utils/           # constants, validation, formatters, stats
```

## 💳 Flux de paiement

L'ordre est important : la déclaration doit exister **avant** le paiement pour que
le webhook puisse la confirmer.

1. La déclaration est créée en base avec `payment_status = 'pending'`
2. L'utilisateur est redirigé vers MoneyFusion, avec `declaration_id` dans `personal_Info`
3. MoneyFusion appelle `POST /api/payments/moneyfusion/webhook/` (jeton partagé vérifié)
4. Le backend passe la déclaration à `paid` et envoie la notification au destinataire
5. `GET /api/declarations/:id/` renvoie **402** tant que le paiement n'est pas confirmé

En développement, laisser `VITE_MONEYFUSION_API_URL` vide et mettre
`ALLOW_UNVERIFIED_PAYMENTS=True` côté backend.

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
Les 11 templates sont testés jusqu'à 360px de large — c'est l'écran que voit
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
