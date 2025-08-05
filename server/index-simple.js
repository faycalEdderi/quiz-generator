const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Stockage en mémoire pour les sessions
let gameSessions = new Map();

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the React app build directory
app.use(express.static(path.join(__dirname, '../build')));

// Utilitaires
function generateSessionCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function generateUniqueSessionCode() {
  let code;
  let attempts = 0;
  do {
    code = generateSessionCode();
    attempts++;
  } while (gameSessions.has(code) && attempts < 100);
  return code;
}

// API routes pour les sessions de quiz
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    activeSessions: gameSessions.size
  });
});

// Créer une session
app.post('/api/sessions', (req, res) => {
  try {
    const { quiz, host } = req.body;
    const sessionCode = generateUniqueSessionCode();
    
    const session = {
      id: sessionCode,
      quiz,
      host,
      participants: [host],
      pendingParticipants: [],
      currentQuestionIndex: 0,
      scores: { [host.id]: 0 },
      isStarted: false,
      isFinished: false,
      createdAt: Date.now(),
      lastActivity: Date.now()
    };
    
    gameSessions.set(sessionCode, session);
    console.log(`✅ Session créée: ${sessionCode} par ${host.name}`);
    
    res.json({ success: true, session });
  } catch (error) {
    console.error('Erreur création session:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Rejoindre une session
app.post('/api/sessions/:sessionId/join', (req, res) => {
  try {
    const { sessionId } = req.params;
    const { user } = req.body;
    
    const session = gameSessions.get(sessionId.toUpperCase());
    if (!session) {
      console.log(`❌ Session ${sessionId} non trouvée. Sessions disponibles:`, Array.from(gameSessions.keys()));
      return res.status(404).json({ success: false, error: 'Session non trouvée' });
    }
    
    if (session.isStarted) {
      return res.status(400).json({ success: false, error: 'Session déjà commencée' });
    }
    
    // Vérifier si l'utilisateur existe déjà
    const existingParticipant = session.participants.find(p => 
      p.id === user.id || p.name.toLowerCase() === user.name.toLowerCase()
    );
    const existingPending = session.pendingParticipants.find(p => 
      p.id === user.id || p.name.toLowerCase() === user.name.toLowerCase()
    );
    
    if (existingParticipant || existingPending) {
      return res.status(400).json({ success: false, error: 'Utilisateur déjà dans la session' });
    }
    
    // Ajouter aux participants en attente
    session.pendingParticipants.push(user);
    session.lastActivity = Date.now();
    
    console.log(`👤 ${user.name} demande à rejoindre ${sessionId}`);
    res.json({ success: true, session });
  } catch (error) {
    console.error('Erreur jointure session:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Obtenir une session
app.get('/api/sessions/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = gameSessions.get(sessionId.toUpperCase());
    
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session non trouvée' });
    }
    
    session.lastActivity = Date.now();
    res.json({ success: true, session });
  } catch (error) {
    console.error('Erreur récupération session:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Approuver un participant
app.post('/api/sessions/:sessionId/approve/:userId', (req, res) => {
  try {
    const { sessionId, userId } = req.params;
    const { hostId } = req.body;
    
    const session = gameSessions.get(sessionId.toUpperCase());
    if (!session || session.host.id !== hostId) {
      return res.status(403).json({ success: false, error: 'Non autorisé' });
    }
    
    const pendingUserIndex = session.pendingParticipants.findIndex(p => p.id === userId);
    if (pendingUserIndex === -1) {
      return res.status(404).json({ success: false, error: 'Utilisateur non trouvé' });
    }
    
    const user = session.pendingParticipants.splice(pendingUserIndex, 1)[0];
    session.participants.push(user);
    session.scores[userId] = 0;
    session.lastActivity = Date.now();
    
    console.log(`✅ ${user.name} approuvé dans ${sessionId}`);
    res.json({ success: true, session });
  } catch (error) {
    console.error('Erreur approbation participant:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Démarrer le jeu
app.post('/api/sessions/:sessionId/start', (req, res) => {
  try {
    const { sessionId } = req.params;
    const { hostId } = req.body;
    
    const session = gameSessions.get(sessionId.toUpperCase());
    if (!session || session.host.id !== hostId) {
      return res.status(403).json({ success: false, error: 'Non autorisé' });
    }
    
    if (session.isStarted) {
      return res.status(400).json({ success: false, error: 'Jeu déjà commencé' });
    }
    
    session.isStarted = true;
    session.currentQuestionIndex = 0;
    session.lastActivity = Date.now();
    
    console.log(`🚀 Jeu démarré dans ${sessionId}`);
    res.json({ success: true, session });
  } catch (error) {
    console.error('Erreur démarrage jeu:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Soumettre une réponse
app.post('/api/sessions/:sessionId/answer', (req, res) => {
  try {
    const { sessionId } = req.params;
    const { userId, answer } = req.body;
    
    const session = gameSessions.get(sessionId.toUpperCase());
    if (!session || !session.isStarted || session.isFinished) {
      return res.status(400).json({ success: false, error: 'Session invalide' });
    }
    
    const currentQuestion = session.quiz.questions[session.currentQuestionIndex];
    if (answer.isCorrect && currentQuestion) {
      session.scores[userId] = (session.scores[userId] || 0) + 10;
    }
    
    session.lastActivity = Date.now();
    res.json({ success: true, session });
  } catch (error) {
    console.error('Erreur soumission réponse:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Question suivante
app.post('/api/sessions/:sessionId/next', (req, res) => {
  try {
    const { sessionId } = req.params;
    const { hostId } = req.body;
    
    const session = gameSessions.get(sessionId.toUpperCase());
    if (!session || session.host.id !== hostId || !session.isStarted) {
      return res.status(403).json({ success: false, error: 'Non autorisé' });
    }
    
    if (session.currentQuestionIndex < session.quiz.questions.length - 1) {
      session.currentQuestionIndex++;
    } else {
      session.isFinished = true;
    }
    
    session.lastActivity = Date.now();
    res.json({ success: true, session });
  } catch (error) {
    console.error('Erreur question suivante:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Lister toutes les sessions actives
app.get('/api/sessions', (req, res) => {
  const sessions = Array.from(gameSessions.values()).map(session => ({
    id: session.id,
    title: session.quiz.title,
    host: session.host.name,
    participants: session.participants.length,
    isStarted: session.isStarted,
    isFinished: session.isFinished,
    createdAt: session.createdAt
  }));
  
  res.json({ success: true, sessions });
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📱 Application disponible sur http://localhost:${PORT}`);
  console.log(`🌐 Pour exposer avec ngrok, utilisez: ngrok http ${PORT}`);
  console.log(`💾 Sessions stockées en mémoire serveur`);
});

module.exports = app;
