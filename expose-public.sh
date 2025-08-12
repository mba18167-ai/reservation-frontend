#!/bin/bash

echo "🌐 Exposition publique de votre site avec Ngrok..."

# Vérifier que nous sommes dans le bon répertoire
if [ ! -f "package.json" ]; then
    echo "❌ Erreur: package.json non trouvé. Assurez-vous d'être dans le répertoire client."
    exit 1
fi

# Vérifier si ngrok est installé
if ! command -v ngrok &> /dev/null; then
    echo "❌ Ngrok n'est pas installé. Installation..."
    curl -s https://ngrok-agent.s3.amazonaws.com/ngrok.asc | sudo tee /etc/apt/trusted.gpg.d/ngrok.asc >/dev/null
    echo "deb https://ngrok-agent.s3.amazonaws.com buster main" | sudo tee /etc/apt/sources.list.d/ngrok.list
    sudo apt update && sudo apt install ngrok -y
fi

# Démarrer le serveur Vite en arrière-plan
echo "🚀 Démarrage du serveur Vite..."
npm run dev &
VITE_PID=$!

# Attendre que le serveur démarre
echo "⏳ Attente du démarrage du serveur..."
sleep 5

# Vérifier que le serveur fonctionne
if ! curl -s http://localhost:3000 > /dev/null; then
    echo "❌ Erreur: Le serveur Vite ne répond pas sur le port 3000"
    kill $VITE_PID 2>/dev/null
    exit 1
fi

echo "✅ Serveur Vite démarré sur http://localhost:3000"

# Créer le tunnel Ngrok
echo "🌍 Création du tunnel public avec Ngrok..."
echo ""
echo "📋 Instructions :"
echo "1. Le tunnel va se créer automatiquement"
echo "2. Vous recevrez une URL publique (ex: https://abc123.ngrok.io)"
echo "3. Partagez cette URL avec vos utilisateurs"
echo "4. Appuyez sur Ctrl+C pour arrêter"
echo ""

# Exposer le port 3000
ngrok http 3000

# Nettoyer à la fin
echo ""
echo "🧹 Nettoyage..."
kill $VITE_PID 2>/dev/null
echo "✅ Tunnel fermé et serveur arrêté" 