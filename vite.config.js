# 🍷 Ma Cave à Vin

Application de gestion de cave à vin — React + Vite

---

## 🚀 Déploiement sur Vercel (guide étape par étape)

### Étape 1 — Créer un compte GitHub
1. Allez sur **github.com**
2. Cliquez "Sign up" et créez un compte gratuit

### Étape 2 — Créer un nouveau dépôt GitHub
1. Cliquez le **+** en haut à droite → "New repository"
2. Nom : `cave-a-vin`
3. Laissez tout le reste par défaut
4. Cliquez **"Create repository"**

### Étape 3 — Uploader les fichiers
1. Sur la page du dépôt, cliquez **"uploading an existing file"**
2. Glissez-déposez **tout le contenu** du dossier `cave-a-vin`
   (les fichiers ET le dossier `src`)
3. Cliquez **"Commit changes"**

### Étape 4 — Créer un compte Vercel
1. Allez sur **vercel.com**
2. Cliquez "Sign Up" → choisissez **"Continue with GitHub"**
3. Autorisez Vercel à accéder à GitHub

### Étape 5 — Déployer
1. Sur Vercel, cliquez **"Add New Project"**
2. Sélectionnez votre dépôt `cave-a-vin`
3. Vercel détecte automatiquement que c'est un projet Vite ✅
4. Cliquez **"Deploy"**
5. Attendez ~1 minute ⏳
6. Votre app est en ligne ! 🎉

Vous obtenez une URL du type : `cave-a-vin.vercel.app`

---

## 🔄 Mettre à jour l'application

Pour toute modification future :
1. Remplacez les fichiers modifiés dans GitHub
2. Vercel redéploie automatiquement en 30 secondes
3. La nouvelle version est disponible pour tous

---

## 🔑 Scanner IA (optionnel)

Pour utiliser le scanner d'étiquette :
1. Allez sur **console.anthropic.com**
2. Créez un compte et générez une clé API
3. Dans l'app → Profil → Clé API → collez votre clé

La clé est stockée uniquement sur votre appareil (localStorage).

---

## 💻 Développement local

```bash
npm install
npm run dev
```

Ouvrez http://localhost:5173
