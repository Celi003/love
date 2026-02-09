# 🚀 Guide de Démarrage Rapide - Shoot.love

## Étape 1 : Installer le Frontend

```bash
# Depuis la racine du projet
npm install
```

## Étape 2 : Installer le Backend

```bash
cd server
npm install
cd ..
```

## Étape 3 : Configurer les variables d'environnement

### Frontend (.env)
Le fichier `.env` existe déjà. Mettre à jour si nécessaire :
```env
VITE_MONEYFUSION_API_URL=https://votre-api-moneyfusion.com
VITE_APP_URL=http://localhost:5173
VITE_API_URL=http://localhost:3000/api
```

### Backend (server/.env)
```bash
cd server
cp .env.example .env
```

Éditer `server/.env` avec vos credentials email :

#### Pour Gmail (développement) :
```env
PORT=3000
FRONTEND_URL=http://localhost:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=votre.email@gmail.com
SMTP_PASS=votre_mot_de_passe_application
SMTP_FROM=votre.email@gmail.com
```

**Important pour Gmail :**
1. Activer l'authentification à 2 facteurs
2. Générer un "Mot de passe d'application" sur : https://myaccount.google.com/apppasswords
3. Utiliser ce mot de passe dans SMTP_PASS

## Étape 4 : Lancer les serveurs

### Terminal 1 - Backend
```bash
cd server
npm run dev
```
✅ API disponible sur http://localhost:3000

### Terminal 2 - Frontend
```bash
# Depuis la racine
npm run dev
```
✅ Application disponible sur http://localhost:5173

## 🎯 Tester l'application

1. Ouvrir http://localhost:5173
2. Cliquer sur "Créer ma déclaration"
3. Suivre les étapes :
   - Choisir un template
   - Personnaliser le message
   - Prévisualiser
   - Remplir les infos (email destinataire)
   - ⚠️ Pour le paiement MoneyFusion, configurer l'API URL

4. Le destinataire recevra un email automatiquement
5. Quand il répond, l'expéditeur reçoit un email automatique

## 🔧 Configuration Email (Options)

### Mailtrap (pour tester sans envoyer de vrais emails)
```env
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_SECURE=false
SMTP_USER=votre_username_mailtrap
SMTP_PASS=votre_password_mailtrap
SMTP_FROM=test@shootlove.app
```

Créer un compte gratuit sur https://mailtrap.io

### SendGrid (pour la production)
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASS=votre_clé_api_sendgrid
SMTP_FROM=noreply@shootlove.app
```

## 📊 Structure du projet

```
Shootlove/
├── src/                    # Frontend Vue.js
│   ├── components/         # Composants réutilisables
│   ├── pages/             # Pages de l'application
│   ├── services/          # API et services
│   └── stores/            # État global (Pinia)
│
├── server/                # Backend Node.js
│   ├── routes/            # Routes API
│   ├── services/          # Email et storage
│   └── data/              # Stockage JSON (auto-créé)
│
└── README.md
```

## ✅ Vérifier que tout fonctionne

### Backend
```bash
curl http://localhost:3000/api/health
```
Réponse attendue : `{"status":"ok","message":"Shoot.love API is running"}`

### Frontend
Ouvrir http://localhost:5173 dans le navigateur

## 🐛 Dépannage

### Le backend ne démarre pas
- Vérifier que le port 3000 est libre
- Vérifier que node_modules est installé dans `server/`
- Vérifier le fichier `.env` dans `server/`

### Emails non envoyés
- Vérifier les credentials SMTP dans `server/.env`
- Vérifier les logs du serveur backend
- Tester avec Mailtrap d'abord

### Erreur CORS
- Vérifier que `FRONTEND_URL` dans `server/.env` correspond à l'URL du frontend
- Vérifier que le backend tourne

## 🚀 Déploiement

### Frontend (Vercel/Netlify)
```bash
npm run build
# Upload le dossier dist/
```

### Backend (Heroku/Render/Railway)
Configurer les variables d'environnement dans votre plateforme de déploiement

## 📞 Support

Pour toute question : support@shootlove.app

---

Bon développement ! 💘
