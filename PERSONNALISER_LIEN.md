# 🌐 Personnalisation de votre lien Vercel

## 🔗 Votre lien actuel

```
https://client-9ivvs69wl-moussa-bas-projects-5b2e16f9.vercel.app
```

---

## 🎯 Options de personnalisation

### **Option 1 : Domaine personnalisé (Recommandé)**

Vous pouvez utiliser votre propre nom de domaine :

1. **Achetez un domaine** (ex: `votre-app.com`)
2. **Ajoutez-le à Vercel :**
   ```bash
   npx vercel domains add votre-app.com
   ```
3. **Configurez les DNS** selon les instructions Vercel

**Résultat :**
```
https://votre-app.com
```

---

### **Option 2 : Sous-domaine Vercel personnalisé**

Vous pouvez obtenir un sous-domaine plus court :

1. **Allez sur** : https://vercel.com/dashboard
2. **Sélectionnez** votre projet
3. **Settings** → **Domains**
4. **Ajoutez** un domaine personnalisé

**Exemples :**
```
https://reservation-app.vercel.app
https://hotel-booking.vercel.app
https://mon-app.vercel.app
```

---

### **Option 3 : Alias de domaine**

Vous pouvez créer des alias pour votre domaine principal :

```bash
# Ajouter un alias
npx vercel alias https://client-9ivvs69wl-moussa-bas-projects-5b2e16f9.vercel.app https://reservation-app.vercel.app
```

---

## 🛠️ Commandes utiles

### **Voir vos domaines :**
```bash
npx vercel domains
```

### **Ajouter un domaine :**
```bash
npx vercel domains add votre-domaine.com
```

### **Lister les alias :**
```bash
npx vercel alias ls
```

### **Créer un alias :**
```bash
npx vercel alias https://url-actuelle.vercel.app https://nouvelle-url.vercel.app
```

---

## 💡 Suggestions de noms

### **Pour votre app de réservation :**
- `reservation-app.vercel.app`
- `hotel-booking.vercel.app`
- `booking-system.vercel.app`
- `reservation-system.vercel.app`

### **Domaine personnalisé :**
- `reservation-app.com`
- `hotel-booking.com`
- `booking-system.com`
- `votre-app.com`

---

## 📋 Étapes pour personnaliser

### **Étape 1 : Choisir un nom**
Décidez du nom que vous voulez utiliser

### **Étape 2 : Vérifier la disponibilité**
```bash
npx vercel domains ls
```

### **Étape 3 : Ajouter le domaine**
```bash
npx vercel domains add votre-nom.vercel.app
```

### **Étape 4 : Redéployer**
```bash
npx vercel --prod
```

---

## 🎉 Résultat final

Après personnalisation, votre lien sera :
```
https://votre-nom-personnalise.vercel.app
```

**Avantages :**
- ✅ Plus court et mémorable
- ✅ Plus professionnel
- ✅ Plus facile à partager
- ✅ Plus facile à retenir

---

## 🔧 Configuration avancée

### **Redirection automatique :**
Vous pouvez configurer des redirections dans `vercel.json` :

```json
{
  "redirects": [
    {
      "source": "/ancien-lien",
      "destination": "/nouveau-lien",
      "permanent": true
    }
  ]
}
```

### **Protection par mot de passe :**
```bash
npx vercel protection add password
```

---

## 📞 Support

Si vous avez besoin d'aide :
1. **Documentation Vercel** : https://vercel.com/docs
2. **Support Vercel** : https://vercel.com/support
3. **Communauté** : https://github.com/vercel/vercel/discussions 