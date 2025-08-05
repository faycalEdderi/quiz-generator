# Guide d'utilisation - Générateur de Quiz

## 🎯 Fonctionnalités corrigées

Le projet de quiz a été corrigé et les principales améliorations incluent :

### ✅ Corrections apportées

1. **Système de codes de session** : 
   - Les codes de session sont maintenant générés uniquement et utilisés directement comme identifiants
   - Plus de problème de concordance entre le code affiché et l'ID de session

2. **Gestion des participants** :
   - Meilleure logique de connexion avec vérification de doublons
   - Messages d'erreur clairs en cas de problème

3. **Logs de débogage** :
   - Ajout de logs pour faciliter le débogage
   - Affichage des sessions actives dans l'interface

## 🚀 Comment utiliser l'application

### Démarrage
```bash
npm start
```
L'application sera disponible sur http://localhost:3000

### Créer un quiz
1. Cliquez sur "🎲 Créer un Quiz"
2. Entrez votre nom d'hôte
3. Configurez votre quiz (titre, catégorie, difficulté, etc.)
4. Cliquez sur "🚀 Créer le Quiz"
5. Notez le code de session généré (ex: ABC123)

### Rejoindre un quiz
1. Cliquez sur "🎮 Rejoindre un Quiz"  
2. Entrez votre nom de participant
3. Entrez le code de session fourni par l'hôte
4. Attendez l'approbation de l'hôte

### Test rapide
1. Cliquez sur "🧪 Session de Test" pour créer automatiquement une session
2. Ouvrez un nouvel onglet sur la même URL
3. Rejoignez avec le code affiché

## 🐛 Débogage

### Problèmes courants

**"Impossible de rejoindre la session"**
- Vérifiez que le code de session est correct (sensible à la casse)
- Assurez-vous que la session n'a pas déjà commencé
- Vérifiez la console du navigateur pour plus de détails

**"Session non trouvée"**
- Les sessions sont stockées dans le localStorage du navigateur
- Si vous effacez le localStorage, les sessions disparaissent
- Vérifiez que vous utilisez le même navigateur/onglet que l'hôte

### Console de débogage
Ouvrez la console du navigateur (F12) pour voir :
- Les tentatives de connexion
- Les sessions disponibles
- Les erreurs éventuelles

### Vérifier les sessions actives
```javascript
// Dans la console du navigateur
localStorage.getItem('quiz_sessions')
```

## 📝 Structure du projet

```
src/
├── components/          # Composants React
│   ├── Home.tsx        # Page d'accueil
│   ├── QuizCreator.tsx # Création de quiz
│   ├── GameLobby.tsx   # Salle d'attente
│   └── GamePlay.tsx    # Jeu en cours
├── context/
│   └── GameContext.tsx # Gestion d'état global
├── services/
│   ├── gameSession.ts  # Gestion des sessions
│   └── quizAPI.ts      # API Trivia
└── types/
    └── index.ts        # Types TypeScript
```

## 🔧 API utilisée

L'application utilise l'API gratuite Open Trivia Database :
- URL : https://opentdb.com/
- Pas d'authentification requise
- Questions en anglais

## 🚀 Déploiement

### Serveur de développement
```bash
npm run dev
```

### Build de production
```bash
npm run build
npm run server
```

### Avec ngrok (pour partage externe)
```bash
npm run deploy
ngrok http 3001
```

## 📱 Fonctionnement multi-joueurs

1. **Stockage local** : Les sessions sont stockées dans le localStorage
2. **Pas de serveur** : Fonctionne sans backend (simulation)
3. **Même navigateur** : Pour un vrai test multi-joueur, utilisez plusieurs onglets
4. **Temps réel simulé** : Les événements sont simulés avec EventTarget

## 🎮 Flux de jeu

1. **Création** → L'hôte configure et lance un quiz
2. **Lobby** → Les participants rejoignent et sont approuvés
3. **Jeu** → Questions posées une par une
4. **Scores** → Calcul en temps réel
5. **Résultats** → Classement final

---

*Pour toute question ou problème, vérifiez d'abord la console du navigateur !*
