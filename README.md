# 🏨 Frontend - Application de Réservation

Frontend React pour l'application de réservation d'hôtels et d'appartements.

## 🚀 Déploiement sur Vercel

### Prérequis
- Compte Vercel
- Repository GitHub pour le frontend

### Étapes de déploiement

1. **Créer un repository GitHub pour le frontend**
   ```bash
   git remote add origin https://github.com/VOTRE_USERNAME/reservation-frontend.git
   git push -u origin main
   ```

2. **Déployer sur Vercel**
   - Allez sur [vercel.com](https://vercel.com)
   - Connectez-vous avec GitHub
   - Cliquez sur "New Project"
   - Importez votre repository frontend
   - Vercel détectera automatiquement React

3. **Configurer les variables d'environnement**
   ```
   REACT_APP_API_URL=https://votre-backend-railway-url.railway.app/api
   REACT_APP_CLOUDINARY_CLOUD_NAME=dcbnzgymz
   REACT_APP_CLOUDINARY_UPLOAD_PRESET=reservation
   ```

## 🔧 Développement Local

```bash
npm install
npm start
```

## 📁 Structure

```
client/
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── types/
├── package.json
└── vercel.json
```

## 🌐 Variables d'Environnement

- `REACT_APP_API_URL` : URL de l'API backend
- `REACT_APP_CLOUDINARY_CLOUD_NAME` : Nom du cloud Cloudinary
- `REACT_APP_CLOUDINARY_UPLOAD_PRESET` : Preset d'upload Cloudinary
