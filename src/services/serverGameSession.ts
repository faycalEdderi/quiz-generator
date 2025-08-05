import axios from 'axios';
import { GameSession, User, Quiz, Answer } from '../types';

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '' // En production, utiliser l'URL relative
  : 'http://localhost:3001'; // En développement

export class ServerGameSessionService {
  private static eventTarget = new EventTarget();
  private static currentUser: User | null = null;
  private static pollingInterval: NodeJS.Timeout | null = null;
  private static currentSessionId: string | null = null;

  static addEventListener(event: string, handler: EventListener) {
    this.eventTarget.addEventListener(event, handler);
  }

  static removeEventListener(event: string, handler: EventListener) {
    this.eventTarget.removeEventListener(event, handler);
  }

  private static emit(event: string, data: any) {
    this.eventTarget.dispatchEvent(new CustomEvent(event, { detail: data }));
  }

  // Créer une session
  static async createSession(quiz: Quiz, host: User): Promise<GameSession> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/sessions`, {
        quiz,
        host
      });

      if (response.data.success) {
        this.currentUser = host;
        this.currentSessionId = response.data.session.id;
        this.startPolling();
        this.emit('sessionCreated', response.data.session);
        return response.data.session;
      } else {
        throw new Error(response.data.error || 'Erreur lors de la création de la session');
      }
    } catch (error) {
      console.error('Erreur création session:', error);
      throw new Error('Impossible de créer la session. Vérifiez votre connexion.');
    }
  }

  // Rejoindre une session
  static async joinSession(sessionId: string, user: User): Promise<boolean> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/join`, {
        sessionId,
        user
      });

      if (response.data.success) {
        this.currentUser = user;
        this.currentSessionId = sessionId;
        this.startPolling();
        this.emit('userJoinRequested', { session: response.data.session, user });
        return true;
      } else {
        console.log('Échec jointure:', response.data.error);
        return false;
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        console.log('Erreur serveur:', error.response.data.error);
      } else {
        console.error('Erreur réseau:', error);
      }
      return false;
    }
  }

  // Obtenir une session
  static async getSession(sessionId: string): Promise<GameSession | null> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/get-session`, {
        sessionId
      });
      
      if (response.data.success) {
        return response.data.session;
      } else {
        return null;
      }
    } catch (error) {
      console.error('Erreur récupération session:', error);
      return null;
    }
  }

  // Approuver un participant
  static async approveParticipant(sessionId: string, userId: string, hostId: string): Promise<boolean> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/approve`, {
        sessionId,
        userId,
        hostId
      });

      if (response.data.success) {
        this.emit('participantApproved', { session: response.data.session });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erreur approbation participant:', error);
      return false;
    }
  }

  // Rejeter un participant
  static async rejectParticipant(sessionId: string, userId: string, hostId: string): Promise<boolean> {
    try {
      // Pour le rejet, on peut simplement récupérer la session mise à jour
      // Le serveur n'a pas besoin d'endpoint spécifique pour rejeter
      this.emit('participantRejected', { sessionId, userId });
      return true;
    } catch (error) {
      console.error('Erreur rejet participant:', error);
      return false;
    }
  }

  // Démarrer le jeu
  static async startGame(sessionId: string, hostId: string): Promise<boolean> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/start-game`, {
        sessionId,
        hostId
      });

      if (response.data.success) {
        this.emit('gameStarted', response.data.session);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erreur démarrage jeu:', error);
      return false;
    }
  }

  // Soumettre une réponse
  static async submitAnswer(sessionId: string, userId: string, answer: Answer): Promise<boolean> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/submit-answer`, {
        sessionId,
        userId,
        answer
      });

      if (response.data.success) {
        this.emit('answerSubmitted', { session: response.data.session, answer });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erreur soumission réponse:', error);
      return false;
    }
  }

  // Question suivante
  static async nextQuestion(sessionId: string, hostId: string): Promise<boolean> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/next-question`, {
        sessionId,
        hostId
      });

      if (response.data.success) {
        if (response.data.session.isFinished) {
          this.emit('gameFinished', response.data.session);
        } else {
          this.emit('nextQuestion', response.data.session);
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erreur question suivante:', error);
      return false;
    }
  }

  // Gestion de l'utilisateur actuel
  static getCurrentUser(): User | null {
    return this.currentUser;
  }

  static setCurrentUser(user: User): void {
    this.currentUser = user;
  }

  static clearCurrentUser(): void {
    this.currentUser = null;
    this.stopPolling();
  }

  // Polling pour les mises à jour en temps réel
  private static startPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }

    this.pollingInterval = setInterval(async () => {
      if (this.currentSessionId) {
        try {
          const session = await this.getSession(this.currentSessionId);
          if (session) {
            this.emit('sessionUpdated', session);
          }
        } catch (error) {
          console.error('Erreur polling:', error);
        }
      }
    }, 2000); // Polling toutes les 2 secondes
  }

  private static stopPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
    this.currentSessionId = null;
  }

  // Obtenir toutes les sessions actives (pour débogage)
  static async getAllSessions(): Promise<any[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/sessions`);
      return response.data.success ? response.data.sessions : [];
    } catch (error) {
      console.error('Erreur récupération sessions:', error);
      return [];
    }
  }

  // Générer un code de session (pour compatibilité)
  static generateSessionCode(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  static generateUniqueSessionCode(): string {
    return this.generateSessionCode(); // Le serveur gère l'unicité
  }
}
