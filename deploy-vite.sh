#!/bin/bash

echo "🚀 Déploiement de l'application avec Vite..."

# Vérifier que nous sommes dans le bon répertoire
if [ ! -f "package.json" ]; then
    echo "❌ Erreur: package.json non trouvé. Assurez-vous d'être dans le répertoire client."
    exit 1
fi

# Nettoyer les builds précédents
echo "🧹 Nettoyage des builds précédents..."
rm -rf dist

# Installer les dépendances si nécessaire
echo "📦 Vérification des dépendances..."
npm install

# Build de production
echo "🔨 Build de production..."
npm run build

# Vérifier que le build a réussi
if [ ! -d "dist" ]; then
    echo "❌ Erreur: Le build a échoué. Le dossier dist n'existe pas."
    exit 1
fi

echo "✅ Build terminé avec succès !"
echo "📁 Contenu du dossier dist:"
ls -la dist/

echo ""
echo "🌐 Pour tester en local:"
echo "   npm run preview"
echo ""
echo "🚀 Pour déployer:"
echo "   - Copiez le contenu du dossier 'dist' vers votre serveur web"
echo "   - Ou utilisez un service comme Vercel, Netlify, ou GitHub Pages"
echo ""
echo "📊 Statistiques du build:"
echo "   - Taille totale: $(du -sh dist | cut -f1)"
echo "   - Nombre de fichiers: $(find dist -type f | wc -l)" 