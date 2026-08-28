# 🚀 Démarrage rapide — Shoot.love

Le projet a deux parties, à lancer en parallèle :

| Dossier | Rôle |
|---|---|
| `love/` | Frontend Vue 3 + Vite + Tailwind |
| `shoot/` | Backend Django + Django REST Framework |

---

## 1. Backend (Django)

```powershell
cd shoot
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

Copy-Item .env.example .env
```

Pour un démarrage local, il suffit de ces trois lignes dans `shoot/.env` :

```env
DEBUG=True
FRONTEND_URL=http://localhost:5173
ALLOW_UNVERIFIED_PAYMENTS=True
```

`DEBUG=True` fournit une clé secrète de développement et bascule sur SQLite :
pas besoin de configurer PostgreSQL pour tester.

```powershell
python manage.py migrate
python manage.py runserver
```

✅ API sur `http://localhost:8000`

---

## 2. Frontend (Vue)

Dans un **second terminal** :

```powershell
cd love
npm install

Copy-Item .env.example .env
```

Dans `love/.env` :

```env
VITE_API_URL=http://127.0.0.1:8000/api
VITE_APP_URL=http://localhost:5173
```

Aucune clé de paiement côté frontend : sans `LEEKPAY_SECRET_KEY` dans
`shoot/.env`, le backend court-circuite le paiement (`ALLOW_UNVERIFIED_PAYMENTS=True`)
et on peut parcourir tout le tunnel sans payer.

```powershell
npm run dev
```

✅ Application sur `http://localhost:5173`

---

## 3. Tester le parcours complet

1. Ouvrir `http://localhost:5173`
2. « Créer ma déclaration » → choisir un template
3. Écrire le message (20 caractères minimum ; les amorces proposées aident)
4. Prévisualiser
5. Renseigner email + téléphone, accepter les conditions, valider
6. L'écran de confirmation affiche le lien `/d/:id`
7. Ouvrir ce lien (idéalement en navigation privée) pour voir la page côté
   destinataire, et répondre

---

## 4. Vérifier que tout fonctionne

```powershell
# Backend
cd shoot
python manage.py test love

# Frontend
cd love
npm test
npm run build
```

---

## Avant de passer en production

Ces points ne sont pas optionnels :

- [ ] `DEBUG=False` **et** `DJANGO_SECRET_KEY` renseignée
      (le serveur refuse de démarrer sans)
- [ ] `ALLOW_UNVERIFIED_PAYMENTS=False` — sinon le paiement est contournable
- [ ] `LEEKPAY_SECRET_KEY` et `LEEKPAY_PUBLIC_KEY` renseignées (tableau de bord LeekPay)
- [ ] `LEEKPAY_WEBHOOK_TOKEN` défini, et l'URL du webhook déclarée chez LeekPay
      avec ce `?token=…` (ou laissée dérivée par le backend)
- [ ] `ALLOWED_HOSTS` et `CORS_ALLOWED_ORIGINS` limités à tes domaines
- [ ] Identifiants PostgreSQL fournis par variables d'environnement
- [ ] `python manage.py check --deploy` ne remonte plus rien de bloquant

---

## Problèmes courants

**Erreur CORS**
Vérifier que `http://localhost:5173` figure dans `CORS_ALLOWED_ORIGINS`
et que le backend tourne bien.

**`GET /api/declarations/:id/` renvoie 402**
Le paiement n'est pas confirmé. En local : `ALLOW_UNVERIFIED_PAYMENTS=True`.

**Le suivi (ouverture / réponse) reste vide**
Il exige le `ownerToken` reçu à la création, conservé en `localStorage`.
Changer de navigateur ou vider le stockage le fait perdre.

**Aucun email n'est envoyé**
Attendu sans `BREVO_API_KEY` : l'envoi est ignoré avec un avertissement en log,
sans bloquer la création.

**Le nom de l'expéditeur n'apparaît pas côté destinataire**
C'est le comportement voulu si la déclaration est anonyme ou si un mode Teaser
est actif : le serveur retire l'identité de la réponse HTTP.

---

## Déploiement

**Frontend (Vercel)** — connecter le repo, configurer les variables
d'environnement. `vercel.json` gère déjà les rewrites SPA.

**Backend (Render / Railway)** — `build.sh` installe les dépendances et applique
les migrations. Configurer toutes les variables d'environnement sur la
plateforme.

---

Bon développement ! 💘
