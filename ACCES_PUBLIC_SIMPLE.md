# 🌐 Accès Public Simple

## Comment permettre à plusieurs personnes d'accéder à votre site

### 🚀 Solution Rapide : Ngrok

**Étape 1 : Démarrer le serveur**
```bash
cd client
npm run dev
```

**Étape 2 : Dans un nouveau terminal, créer le tunnel public**
```bash
cd client
./start-ngrok.sh
```

**Étape 3 : Copier l'URL publique**
Ngrok vous donnera une URL comme :
```
https://abc123.ngrok.io
```

**Étape 4 : Partager l'URL**
Envoyez cette URL à vos utilisateurs. Ils pourront accéder à votre site depuis n'importe où !

---

### 🌍 Solution Permanente : Vercel

**Pour un déploiement permanent :**
```bash
cd client
./deploy-vercel.sh
```

Cela créera une URL permanente comme :
```
https://votre-app.vercel.app
```

---

### 📱 Accès depuis téléphone/tablette

1. **Même réseau WiFi :**
   ```
   http://192.168.100.13:3000
   ```

2. **Depuis n'importe où :**
   - Utilisez l'URL Ngrok ou Vercel
   - Fonctionne sur tous les appareils

---

## 🎯 Commandes rapides

| Action | Commande |
|--------|----------|
| **Démarrer le serveur** | `npm run dev` |
| **Créer tunnel public** | `./start-ngrok.sh` |
| **Déployer permanent** | `./deploy-vercel.sh` |
| **Accès réseau local** | `npm run dev -- --host` |

---

## 🔗 URLs d'exemple

- **Local** : `http://localhost:3000`
- **Réseau local** : `http://192.168.100.13:3000`
- **Ngrok** : `https://abc123.ngrok.io`
- **Vercel** : `https://votre-app.vercel.app`

---

## ⚠️ Important

- **Ngrok** : URL change à chaque redémarrage
- **Vercel** : URL permanente
- **Réseau local** : Fonctionne seulement sur le même WiFi 