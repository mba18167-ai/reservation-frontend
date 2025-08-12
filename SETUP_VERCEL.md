# 🚀 Configuration Vercel pour accès public

## Étape 1 : Créer un compte Vercel

1. **Allez sur** : https://vercel.com/signup
2. **Choisissez** : "Continue with GitHub" (recommandé)
3. **Autorisez** Vercel à accéder à votre GitHub
4. **Complétez** votre profil

## Étape 2 : Connexion depuis le terminal

```bash
cd client
npx vercel login
```

## Étape 3 : Déployer

```bash
npx vercel --prod
```

## Étape 4 : Obtenir votre URL publique

Vercel vous donnera une URL comme :
```
https://votre-app.vercel.app
```

---

## 🔗 URLs d'accès disponibles

### **Réseau local (immédiat) :**
```
http://192.168.100.13:3000
```

### **Vercel (permanent) :**
```
https://votre-app.vercel.app
```

---

## 📱 Partage avec vos utilisateurs

**Envoyez simplement l'URL à vos utilisateurs :**

- **Pour le même réseau WiFi** : `http://192.168.100.13:3000`
- **Pour accès depuis partout** : `https://votre-app.vercel.app` (après configuration Vercel)

---

## ✅ Avantages de chaque solution

| Solution | Gratuit | Permanent | Accès | Facilité |
|----------|---------|-----------|-------|----------|
| **Réseau local** | ✅ | ❌ | Même WiFi | ⭐⭐⭐⭐⭐ |
| **Vercel** | ✅ | ✅ | Partout | ⭐⭐⭐⭐ | 