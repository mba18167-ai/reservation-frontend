#!/bin/bash

echo "🌐 Démarrage de Ngrok pour exposer votre site..."

# Vérifier que le serveur Vite fonctionne
if ! curl -s http://localhost:3000 > /dev/null; then
    echo "❌ Erreur: Le serveur Vite n'est pas démarré sur le port 3000"
    echo "💡 Démarrez d'abord le serveur avec: npm run dev"
    exit 1
fi

echo "✅ Serveur Vite détecté sur http://localhost:3000"
echo ""
echo "🌍 Création du tunnel public avec Ngrok..."
echo "📋 Instructions :"
echo "1. Ngrok va créer une URL publique"
echo "2. Copiez cette URL et partagez-la"
echo "3. Appuyez sur Ctrl+C pour arrêter"
echo ""

# Démarrer Ngrok
ngrok http 3000 