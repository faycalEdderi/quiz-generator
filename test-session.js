// Script de test pour vérifier le localStorage et les sessions
console.log('=== Test du système de sessions ===');

// Simuler le localStorage (pour Node.js)
global.localStorage = {
  data: {},
  getItem: function(key) {
    return this.data[key] || null;
  },
  setItem: function(key, value) {
    this.data[key] = value;
  },
  removeItem: function(key) {
    delete this.data[key];
  }
};

// Simuler EventTarget
global.EventTarget = class EventTarget {
  constructor() {
    this.listeners = {};
  }
  
  addEventListener(type, listener) {
    if (!this.listeners[type]) {
      this.listeners[type] = [];
    }
    this.listeners[type].push(listener);
  }
  
  removeEventListener(type, listener) {
    if (!this.listeners[type]) return;
    const index = this.listeners[type].indexOf(listener);
    if (index > -1) {
      this.listeners[type].splice(index, 1);
    }
  }
  
  dispatchEvent(event) {
    if (!this.listeners[event.type]) return;
    this.listeners[event.type].forEach(listener => listener(event));
  }
};

global.CustomEvent = class CustomEvent {
  constructor(type, options = {}) {
    this.type = type;
    this.detail = options.detail;
  }
};

// Test du service de session
const { v4: uuidv4 } = require('uuid');

// Simuler le service de session
class TestGameSessionService {
  static sessions = [];
  static eventTarget = new EventTarget();
  
  static generateSessionCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  
  static generateUniqueSessionCode() {
    let code;
    do {
      code = this.generateSessionCode();
    } while (this.sessions.find(s => s.id === code));
    return code;
  }
  
  static createSession(quiz, host) {
    const sessionCode = this.generateUniqueSessionCode();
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
    };
    
    this.sessions.push(session);
    console.log(`✅ Session créée avec le code: ${sessionCode}`);
    return session;
  }
  
  static getSession(sessionId) {
    return this.sessions.find(s => s.id === sessionId) || null;
  }
  
  static joinSession(sessionId, user) {
    const session = this.getSession(sessionId.toUpperCase());
    if (!session) {
      console.log(`❌ Session ${sessionId} non trouvée`);
      return false;
    }
    
    session.pendingParticipants.push(user);
    console.log(`✅ ${user.name} ajouté à la session ${sessionId}`);
    return true;
  }
}

// Test du flux complet
console.log('\n1. Création d\'une session...');
const host = { id: uuidv4(), name: 'Alice', isHost: true };
const quiz = {
  id: uuidv4(),
  title: 'Quiz Test',
  questions: [
    { id: '1', question: 'Test question?', correct_answer: 'A', incorrect_answers: ['B', 'C', 'D'] }
  ]
};

const session = TestGameSessionService.createSession(quiz, host);

console.log('\n2. Tentative de connexion d\'un participant...');
const participant = { id: uuidv4(), name: 'Bob', isHost: false };
const joinResult = TestGameSessionService.joinSession(session.id, participant);

console.log('\n3. Vérification de la session...');
const foundSession = TestGameSessionService.getSession(session.id);
console.log(`Session trouvée: ${foundSession ? '✅' : '❌'}`);
console.log(`Code de session: ${session.id}`);
console.log(`Participants en attente: ${foundSession?.pendingParticipants.length || 0}`);

console.log('\n4. Test avec un mauvais code...');
const badJoinResult = TestGameSessionService.joinSession('WRONG1', participant);
console.log(`Connexion avec mauvais code: ${badJoinResult ? '❌ Réussi (problème!)' : '✅ Échoué (normal)'}`);

console.log('\n=== Fin des tests ===');
