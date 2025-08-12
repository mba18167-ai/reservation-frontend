# 🚀 Guide de Déploiement Vercel - Frontend React

## 📋 Prérequis

- Compte Vercel (gratuit)
- Repository GitHub pour le frontend
- Backend Django déployé sur Railway

## 🔧 Étape 1 : Créer un Repository GitHub pour le Frontend

1. **Allez sur GitHub.com**
2. **Créez un nouveau repository** : `reservation-frontend`
3. **Ne pas initialiser** avec README

## 🔗 Étape 2 : Connecter le Repository Local

```bash
# Dans le dossier client
git remote add origin https://github.com/VOTRE_USERNAME/reservation-frontend.git
git push -u origin main
```

## 🌐 Étape 3 : Déployer sur Vercel

### 3.1 Créer un compte Vercel
1. Allez sur [vercel.com](https://vercel.com)
2. Cliquez sur "Sign Up"
3. Connectez-vous avec GitHub

### 3.2 Créer un nouveau projet
1. **Cliquez sur "New Project"**
2. **Importez votre repository** `reservation-frontend`
3. **Vercel détectera automatiquement** React
4. **Cliquez sur "Deploy"**

### 3.3 Configuration automatique
Vercel détectera automatiquement :
- ✅ Framework : Create React App
- ✅ Build Command : `npm run build`
- ✅ Output Directory : `build`
- ✅ Install Command : `npm install`

## 🔧 Étape 4 : Configurer les Variables d'Environnement

Dans Vercel, allez dans votre projet → Settings → Environment Variables :

```env
REACT_APP_API_URL=https://votre-backend-railway-url.railway.app/api
REACT_APP_CLOUDINARY_CLOUD_NAME=dcbnzgymz
REACT_APP_CLOUDINARY_UPLOAD_PRESET=reservation
```

### 4.1 Ajouter les variables
1. **Cliquez sur "Add New"**
2. **Nom** : `REACT_APP_API_URL`
3. **Valeur** : `https://votre-backend-railway-url.railway.app/api`
4. **Environments** : Production, Preview, Development
5. **Répétez** pour les autres variables

## 🔄 Étape 5 : Redéployer

Après avoir ajouté les variables d'environnement :
1. **Allez dans "Deployments"**
2. **Cliquez sur "Redeploy"** (trois points → Redeploy)

## 🌍 Étape 6 : Domaines Personnalisés (Optionnel)

### 6.1 Ajouter un domaine personnalisé
1. **Settings** → **Domains**
2. **Ajoutez votre domaine** (ex: `app.votresite.com`)
3. **Suivez les instructions** pour configurer DNS

### 6.2 Configuration DNS
- **Type** : CNAME
- **Nom** : `app` (ou sous-domaine de votre choix)
- **Valeur** : `cname.vercel-dns.com`

## 🧪 Étape 7 : Test du Déploiement

### 7.1 Test de base
1. **Visitez votre URL Vercel**
2. **Vérifiez** que la page se charge
3. **Testez** la navigation

### 7.2 Test des fonctionnalités
1. **Connexion utilisateur**
2. **Navigation entre pages**
3. **Upload d'images** (Cloudinary)
4. **Réservations** (API backend)

## 🔒 Étape 8 : Sécurité

### 8.1 Variables d'environnement
- ✅ **Ne jamais** commiter les variables sensibles
- ✅ **Utiliser** les variables d'environnement Vercel
- ✅ **Protéger** les clés API

### 8.2 HTTPS
- ✅ **Vercel fournit** automatiquement HTTPS
- ✅ **Pas de configuration** supplémentaire nécessaire

## 📊 Étape 9 : Monitoring

### 9.1 Analytics
- **Vercel Analytics** : Surveillez les performances
- **Real User Monitoring** : Analysez l'expérience utilisateur

### 9.2 Logs
- **Function Logs** : Surveillez les erreurs
- **Build Logs** : Vérifiez les déploiements

## 🚨 Dépannage

### Erreur de build
1. **Vérifiez** les logs de build
2. **Testez** localement avec `npm run build`
3. **Vérifiez** les dépendances

### Erreur d'API
1. **Vérifiez** `REACT_APP_API_URL`
2. **Testez** l'API backend
3. **Vérifiez** CORS

### Erreur Cloudinary
1. **Vérifiez** les variables Cloudinary
2. **Testez** l'upload localement
3. **Vérifiez** les permissions

## 📞 Support

- **Vercel Docs** : [vercel.com/docs](https://vercel.com/docs)
- **React Docs** : [reactjs.org](https://reactjs.org)
- **Create React App** : [create-react-app.dev](https://create-react-app.dev)

## 🎉 Félicitations !

Votre frontend React est maintenant déployé sur Vercel !

### URLs typiques :
- **Production** : `https://votre-app.vercel.app`
- **Preview** : `https://votre-app-git-main.vercel.app`
- **Custom Domain** : `https://app.votresite.com`

### Prochaines étapes :
1. **Déployer le backend** sur Railway
2. **Configurer** les variables d'environnement
3. **Tester** l'application complète
4. **Configurer** un domaine personnalisé 