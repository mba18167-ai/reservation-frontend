#!/bin/bash

echo "🚀 Déploiement sur Vercel..."

# Vérifier que nous sommes dans le bon répertoire
if [ ! -f "package.json" ]; then
    echo "❌ Erreur: package.json non trouvé. Assurez-vous d'être dans le répertoire client."
    exit 1
fi

# Vérifier si Vercel CLI est installé localement
if [ ! -f "node_modules/.bin/vercel" ]; then
    echo "📦 Installation de Vercel CLI..."
    npm install --save-dev vercel
fi

# Build de production
echo "🔨 Build de production..."
npm run build

# Vérifier que le build a réussi
if [ ! -d "dist" ]; then
    echo "❌ Erreur: Le build a échoué."
    exit 1
fi

# Déployer sur Vercel
echo "🌐 Déploiement sur Vercel..."
echo ""
echo "📋 Instructions :"
echo "1. Si c'est votre première fois, vous devrez vous connecter"
echo "2. Suivez les instructions à l'écran"
echo "3. Vercel vous donnera une URL publique"
echo "4. Cette URL sera permanente et accessible partout"
echo ""

npx vercel --prod

echo ""
echo "✅ Déploiement terminé !"
echo "🌍 Votre site est maintenant accessible publiquement" 