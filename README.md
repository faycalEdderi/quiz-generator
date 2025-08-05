# 🎯 Générateur de Quiz Interactif

Une application React complète pour créer et jouer à des quiz en temps réel, sans base de données !

## ✅ Statut : Projet CORRIGÉ et FONCTIONNEL

Les problèmes de connexion des participants ont été résolus ! Le système de codes de session fonctionne maintenant correctement.

## 🌟 Fonctionnalités

- ✨ **Génération automatique de questions** via l'API Open Trivia Database
- 🏆 **Comptabilisation des scores en temps réel**
- 👥 **Système d'approbation des participants** par l'hôte
- ⚡ **Aucune inscription requise** - juste un nom d'utilisateur
- 🎮 **Interface intuitive et responsive**
- 🌐 **Déployable facilement avec ngrok**
- 🐛 **Débogage amélioré** avec logs et affichage des sessions actives

## 🚀 Installation et Démarrage

### Prérequis
- Node.js (version 14 ou supérieure)
- npm ou yarn

### Installation
```bash
# Se placer dans le dossier du projet
cd quiz-generator

# Installer les dépendances
npm install
```

### Développement
```bash
# Démarrer en mode développement
npm start
```
L'application sera disponible sur `http://localhost:3000`

### Test rapide
1. Ouvrez `http://localhost:3000`
2. Cliquez sur "🧪 Session de Test" pour créer automatiquement une session
3. Ouvrez un nouvel onglet sur la même URL
4. Testez la connexion avec le code affiché

## 📖 Guide d'utilisation

### 1. Créer un Quiz
1. Cliquez sur "🎲 Créer un Quiz"
2. Entrez votre nom (vous serez l'hôte)
3. Configurez votre quiz :
   - Titre et description
   - Catégorie (Science, Histoire, etc.)
   - Difficulté (Facile, Moyen, Difficile)
   - Nombre de questions (5-20)
4. Cliquez sur "🚀 Créer le Quiz"
5. **Notez le code de session généré** (ex: ABC123)

### 2. Rejoindre un Quiz
1. Cliquez sur "🎮 Rejoindre un Quiz"
2. Entrez votre nom
3. Saisissez le code de session (6-8 caractères)
4. Attendez l'approbation de l'hôte

### 3. Gestion des Participants (Hôte)
- Les nouveaux participants apparaissent dans "En attente d'approbation"
- Cliquez sur "✅ Accepter" ou "❌ Refuser" pour chaque participant
- Démarrez le quiz quand tous les participants sont prêts

### 4. Jouer au Quiz
- Lisez la question et sélectionnez votre réponse
- Cliquez sur "✅ Confirmer la réponse"
- Attendez que l'hôte passe à la question suivante
- Les scores sont mis à jour en temps réel

## 🐛 Résolution de problèmes

### "Impossible de rejoindre la session"
- Vérifiez que le code de session est correct
- Assurez-vous que la session n'a pas déjà commencé
- Consultez la console du navigateur (F12) pour plus de détails

### Sessions qui disparaissent
- Les sessions sont stockées dans le localStorage du navigateur
- Utilisez le même navigateur/onglet que l'hôte
- Pour un vrai test multi-joueur, ouvrez plusieurs onglets

### Débogage
- Ouvrez la console du navigateur (F12)
- Les logs montrent les tentatives de connexion et erreurs
- L'interface affiche les sessions actives lors de la connexion

## 🌐 Déploiement avec ngrok

### Étape 1 : Préparer l'application
```bash
npm run build
npm run server
```

### Étape 2 : Exposer avec ngrok
```bash
# Dans un nouveau terminal
ngrok http 3001
```

### Étape 3 : Partager l'URL
ngrok vous donnera une URL publique comme `https://abc123.ngrok.io`
Partagez cette URL avec vos participants !

## 📁 Fichiers importants

- `src/services/gameSession.ts` - Gestion des sessions et codes
- `src/context/GameContext.tsx` - État global de l'application
- `src/components/Home.tsx` - Page d'accueil avec débogage
- `GUIDE_UTILISATION.md` - Guide détaillé d'utilisation

## 🎉 Amusez-vous bien !

Créez des quiz amusants et défiez vos amis ! 🏆

---

*Voir `GUIDE_UTILISATION.md` pour plus de détails sur le débogage et l'utilisation avancée.*

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).
