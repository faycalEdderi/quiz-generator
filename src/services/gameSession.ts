import { v4 as uuidv4 } from 'uuid';
import { GameSession, Quiz, User, Answer } from '../types';

export class GameSessionService {
  private static readonly STORAGE_KEY = 'quiz_sessions';
  private static readonly USER_KEY = 'current_user';
  
  // Simuler des événements WebSocket avec EventTarget
  private static eventTarget = new EventTarget();

  static addEventListener(event: string, handler: EventListener) {
    this.eventTarget.addEventListener(event, handler);
  }

  static removeEventListener(event: string, handler: EventListener) {
    this.eventTarget.removeEventListener(event, handler);
  }

  private static emit(event: string, data: any) {
    this.eventTarget.dispatchEvent(new CustomEvent(event, { detail: data }));
  }

  static createSession(quiz: Quiz, host: User): GameSession {
    // Générer un code de session simple et unique
    const sessionCode = this.generateUniqueSessionCode();
    
    const session: GameSession = {
      id: sessionCode, // Utiliser le code court directement comme ID
      quiz,
      host,
      participants: [host],
      pendingParticipants: [],
      currentQuestionIndex: 0,
      scores: { [host.id]: 0 },
      isStarted: false,
      isFinished: false,
    };

    this.saveSession(session);
    this.emit('sessionCreated', session);
    return session;
  }

  static joinSession(sessionId: string, user: User): boolean {
    const session = this.getSession(sessionId.toUpperCase());
    if (!session) {
      console.log('Session not found:', sessionId);
      return false;
    }

    if (session.isStarted) {
      console.log('Session already started:', sessionId);
      return false;
    }

    // Vérifier si l'utilisateur est déjà dans la session
    const existingParticipant = session.participants.find(p => p.id === user.id || p.name.toLowerCase() === user.name.toLowerCase());
    const existingPending = session.pendingParticipants.find(p => p.id === user.id || p.name.toLowerCase() === user.name.toLowerCase());
    
    if (existingParticipant || existingPending) {
      console.log('User already in session:', user.name);
      return false;
    }

    // Ajouter l'utilisateur aux participants en attente
    session.pendingParticipants.push(user);
    this.saveSession(session);
    
    console.log('User added to pending participants:', user.name);
    this.emit('userJoinRequested', { session, user });
    return true;
  }

  static approveParticipant(sessionId: string, userId: string, hostId: string): boolean {
    const session = this.getSession(sessionId);
    if (!session || session.host.id !== hostId) return false;

    const pendingUser = session.pendingParticipants.find(p => p.id === userId);
    if (!pendingUser) return false;

    // Déplacer de pending vers participants
    session.pendingParticipants = session.pendingParticipants.filter(p => p.id !== userId);
    session.participants.push(pendingUser);
    session.scores[userId] = 0;

    this.saveSession(session);
    this.emit('participantApproved', { session, user: pendingUser });
    return true;
  }

  static rejectParticipant(sessionId: string, userId: string, hostId: string): boolean {
    const session = this.getSession(sessionId);
    if (!session || session.host.id !== hostId) return false;

    session.pendingParticipants = session.pendingParticipants.filter(p => p.id !== userId);
    this.saveSession(session);
    this.emit('participantRejected', { sessionId, userId });
    return true;
  }

  static startGame(sessionId: string, hostId: string): boolean {
    const session = this.getSession(sessionId);
    if (!session || session.host.id !== hostId || session.isStarted) return false;

    session.isStarted = true;
    session.currentQuestionIndex = 0;
    this.saveSession(session);
    this.emit('gameStarted', session);
    return true;
  }

  static submitAnswer(sessionId: string, userId: string, answer: Answer): boolean {
    const session = this.getSession(sessionId);
    if (!session || !session.isStarted || session.isFinished) return false;

    // Vérifier si la réponse est correcte
    const currentQuestion = session.quiz.questions[session.currentQuestionIndex];
    if (answer.isCorrect && currentQuestion) {
      session.scores[userId] = (session.scores[userId] || 0) + 10;
    }

    this.saveSession(session);
    this.emit('answerSubmitted', { session, answer });
    return true;
  }

  static nextQuestion(sessionId: string, hostId: string): boolean {
    const session = this.getSession(sessionId);
    if (!session || session.host.id !== hostId || !session.isStarted) return false;

    if (session.currentQuestionIndex < session.quiz.questions.length - 1) {
      session.currentQuestionIndex++;
      this.saveSession(session);
      this.emit('nextQuestion', session);
      return true;
    } else {
      // Fin du quiz
      session.isFinished = true;
      this.saveSession(session);
      this.emit('gameFinished', session);
      return true;
    }
  }

  static getSession(sessionId: string): GameSession | null {
    const sessions = this.getAllSessions();
    const found = sessions.find(s => s.id === sessionId) || null;
    
    if (!found) {
      console.log('Available sessions:', sessions.map(s => ({ id: s.id, title: s.quiz.title })));
      console.log('Looking for session:', sessionId);
    }
    
    return found;
  }

  static getAllSessions(): GameSession[] {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  private static saveSession(session: GameSession): void {
    const sessions = this.getAllSessions();
    const index = sessions.findIndex(s => s.id === session.id);
    
    if (index >= 0) {
      sessions[index] = session;
    } else {
      sessions.push(session);
    }
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(sessions));
  }

  static getCurrentUser(): User | null {
    const stored = localStorage.getItem(this.USER_KEY);
    return stored ? JSON.parse(stored) : null;
  }

  static setCurrentUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  static clearCurrentUser(): void {
    localStorage.removeItem(this.USER_KEY);
  }

  static generateSessionCode(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  static generateUniqueSessionCode(): string {
    let code: string;
    let attempts = 0;
    const maxAttempts = 100;
    
    do {
      code = this.generateSessionCode();
      attempts++;
      
      if (attempts > maxAttempts) {
        // Fallback: utiliser un UUID court si on ne trouve pas de code unique
        code = uuidv4().substring(0, 8).toUpperCase();
        break;
      }
    } while (this.getSession(code) !== null);
    
    return code;
  }
}
