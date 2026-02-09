# Shoot.love 💘

Plateforme web moderne pour envoyer des déclarations d'amour de manière originale et interactive.

## 🚀 Fonctionnalités

- **6 templates uniques** : Game Over, Playlist Feelings, Swipe Right IRL, Chat Simulation, Graffiti Digital, Quick Vibe
- **Personnalisation complète** : Message, musique, emojis, anonymat
- **Paiement sécurisé** : Intégration MoneyFusion (200F CFA)
- **Multi-canal** : Envoi par WhatsApp, Email ou lien direct
- **Réponse gratuite** : Le destinataire peut répondre sans payer
- **Sans backend** : Application 100% frontend avec stockage local

## 📋 Prérequis

- Node.js 18+ et npm
- Un compte MoneyFusion pour le paiement

## 🛠️ Installation

1. Cloner le repository :
```bash
git clone https://github.com/votre-username/shootlove.git
cd shootlove
```

2. Installer les dépendances :
```bash
npm install
```

3. Configurer les variables d'environnement :
```bash
cp .env.example .env
```

Puis éditer `.env` avec votre URL API MoneyFusion :
```
VITE_MONEYFUSION_API_URL=https://votre-url-api-moneyfusion.com
```

4. Lancer le serveur de développement :
```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## 📦 Build pour production

```bash
npm run build
```

Les fichiers seront générés dans le dossier `dist/`

## 🏗️ Architecture

```
src/
├── assets/          # CSS et ressources statiques
├── components/      # Composants Vue réutilisables
│   ├── common/      # Boutons, inputs, modals, etc.
│   ├── creator/     # Étapes de création de déclaration
│   ├── layout/      # Header, Footer
│   └── templates/   # 6 templates de déclaration
├── pages/           # Pages de l'application
├── router/          # Configuration Vue Router
├── services/        # Services (paiement MoneyFusion)
├── stores/          # Stores Pinia (état global)
└── utils/           # Fonctions utilitaires
```

## 💳 Intégration MoneyFusion

L'application utilise l'API MoneyFusion pour le paiement :

1. **Initiation du paiement** : Appel POST à l'API avec les données
2. **Redirection** : L'utilisateur est redirigé vers MoneyFusion
3. **Retour** : Après paiement, retour vers l'application
4. **Confirmation** : La déclaration est sauvegardée et le lien est généré

### Exemple de données de paiement

```javascript
{
  totalPrice: 200,
  article: [{ declaration: 200 }],
  numeroSend: "+229XXXXXXXX",
  nomclient: "Kevin",
  personal_Info: [{
    recipientName: "Sarah",
    senderEmail: "kevin@example.com"
  }],
  return_url: "https://shootlove.app/create",
  webhook_url: "" // Optionnel en mode sans backend
}
```

## 🎨 Personnalisation

### Couleurs

Les couleurs sont définies dans `tailwind.config.js` :

```javascript
colors: {
  'violet-electric': '#8338EC',
  'magenta': '#FF006E',
  'cyan-bright': '#06FFF0',
  'orange-coral': '#FF8500',
  // ...
}
```

### Prix

Le prix est défini dans `src/utils/constants.js` :

```javascript
export const PRICE = {
  XOF: 200,
  EUR: 0.30,
  USD: 0.33
}
```

## 📱 Responsive

L'application est entièrement responsive avec des breakpoints :
- Mobile : < 768px
- Tablet : 768px - 1024px
- Desktop : > 1024px

## 🔒 Sécurité

- Validation côté client de tous les formulaires
- Sanitization des inputs
- HTTPS obligatoire en production
- Pas de données sensibles stockées

## 📈 Analytics

Pour ajouter Google Analytics, modifier `src/main.js` :

```javascript
// Ajouter votre code GA ici
```

## 🚢 Déploiement

### Vercel (recommandé)

1. Connecter votre repo GitHub
2. Configurer les variables d'environnement
3. Deploy automatique à chaque push

### Netlify

1. `npm run build`
2. Uploader le dossier `dist/`
3. Configurer les redirects pour SPA

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une pull request.

## 📄 Licence

MIT

## 💬 Support

Pour toute question : support@shootlove.app

---

Fait avec ❤️ par Shoot.love
