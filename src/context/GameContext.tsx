import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { GameSession, User, Quiz, Answer } from '../types';
import { ServerGameSessionService } from '../services/serverGameSession';

interface GameState {
  currentUser: User | null;
  currentSession: GameSession | null;
  isHost: boolean;
  isConnected: boolean;
  error: string | null;
}

type GameAction = 
  | { type: 'SET_USER'; payload: User }
  | { type: 'SET_SESSION'; payload: GameSession }
  | { type: 'UPDATE_SESSION'; payload: GameSession }
  | { type: 'CLEAR_SESSION' }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_CONNECTED'; payload: boolean };

const initialState: GameState = {
  currentUser: null,
  currentSession: null,
  isHost: false,
  isConnected: false,
  error: null,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        currentUser: action.payload,
        isHost: action.payload.isHost,
      };
    case 'SET_SESSION':
      return {
        ...state,
        currentSession: action.payload,
        isConnected: true,
      };
    case 'UPDATE_SESSION':
      return {
        ...state,
        currentSession: action.payload,
      };
    case 'CLEAR_SESSION':
      return {
        ...state,
        currentSession: null,
        isConnected: false,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    case 'SET_CONNECTED':
      return {
        ...state,
        isConnected: action.payload,
      };
    default:
      return state;
  }
}

interface GameContextType extends GameState {
  createGame: (quiz: Quiz, user: User) => Promise<void>;
  joinGame: (sessionId: string, user: User) => Promise<boolean>;
  approveParticipant: (userId: string) => Promise<boolean>;
  rejectParticipant: (userId: string) => Promise<boolean>;
  startGame: () => Promise<boolean>;
  submitAnswer: (answer: Answer) => Promise<boolean>;
  nextQuestion: () => Promise<boolean>;
  leaveGame: () => void;
  clearError: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}

interface GameProviderProps {
  children: ReactNode;
}

export function GameProvider({ children }: GameProviderProps) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  useEffect(() => {
    // Restaurer l'utilisateur depuis le service
    const savedUser = ServerGameSessionService.getCurrentUser();
    if (savedUser) {
      dispatch({ type: 'SET_USER', payload: savedUser });
    }

    // Écouter les événements de session
    const handleSessionCreated = (event: Event) => {
      const session = (event as CustomEvent).detail;
      dispatch({ type: 'SET_SESSION', payload: session });
    };

    const handleUserJoinRequested = (event: Event) => {
      const { session } = (event as CustomEvent).detail;
      dispatch({ type: 'UPDATE_SESSION', payload: session });
    };

    const handleParticipantApproved = (event: Event) => {
      const { session } = (event as CustomEvent).detail;
      dispatch({ type: 'UPDATE_SESSION', payload: session });
    };

    const handleGameStarted = (event: Event) => {
      const session = (event as CustomEvent).detail;
      dispatch({ type: 'UPDATE_SESSION', payload: session });
    };

    const handleAnswerSubmitted = (event: Event) => {
      const { session } = (event as CustomEvent).detail;
      dispatch({ type: 'UPDATE_SESSION', payload: session });
    };

    const handleNextQuestion = (event: Event) => {
      const session = (event as CustomEvent).detail;
      dispatch({ type: 'UPDATE_SESSION', payload: session });
    };

    const handleGameFinished = (event: Event) => {
      const session = (event as CustomEvent).detail;
      dispatch({ type: 'UPDATE_SESSION', payload: session });
    };

    const handleSessionUpdated = (event: Event) => {
      const session = (event as CustomEvent).detail;
      dispatch({ type: 'UPDATE_SESSION', payload: session });
    };

    // Ajouter les événements listeners
    ServerGameSessionService.addEventListener('sessionCreated', handleSessionCreated);
    ServerGameSessionService.addEventListener('userJoinRequested', handleUserJoinRequested);
    ServerGameSessionService.addEventListener('participantApproved', handleParticipantApproved);
    ServerGameSessionService.addEventListener('gameStarted', handleGameStarted);
    ServerGameSessionService.addEventListener('answerSubmitted', handleAnswerSubmitted);
    ServerGameSessionService.addEventListener('nextQuestion', handleNextQuestion);
    ServerGameSessionService.addEventListener('gameFinished', handleGameFinished);
    ServerGameSessionService.addEventListener('sessionUpdated', handleSessionUpdated);

    return () => {
      // Nettoyer les event listeners
      ServerGameSessionService.removeEventListener('sessionCreated', handleSessionCreated);
      ServerGameSessionService.removeEventListener('userJoinRequested', handleUserJoinRequested);
      ServerGameSessionService.removeEventListener('participantApproved', handleParticipantApproved);
      ServerGameSessionService.removeEventListener('gameStarted', handleGameStarted);
      ServerGameSessionService.removeEventListener('answerSubmitted', handleAnswerSubmitted);
      ServerGameSessionService.removeEventListener('nextQuestion', handleNextQuestion);
      ServerGameSessionService.removeEventListener('gameFinished', handleGameFinished);
      ServerGameSessionService.removeEventListener('sessionUpdated', handleSessionUpdated);
    };
  }, []);

  const createGame = async (quiz: Quiz, user: User): Promise<void> => {
    try {
      dispatch({ type: 'SET_USER', payload: user });
      ServerGameSessionService.setCurrentUser(user);
      const session = await ServerGameSessionService.createSession(quiz, user);
      dispatch({ type: 'SET_SESSION', payload: session });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create game session';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    }
  };

  const joinGame = async (sessionId: string, user: User): Promise<boolean> => {
    try {
      dispatch({ type: 'SET_USER', payload: user });
      ServerGameSessionService.setCurrentUser(user);
      
      console.log('Joining session:', sessionId, 'as user:', user.name);
      const success = await ServerGameSessionService.joinSession(sessionId, user);
      
      if (success) {
        const session = await ServerGameSessionService.getSession(sessionId);
        if (session) {
          console.log('Successfully joined session:', session.id);
          dispatch({ type: 'SET_SESSION', payload: session });
        } else {
          console.error('Session found during join but not retrievable afterwards');
          dispatch({ type: 'SET_ERROR', payload: 'Erreur lors de la récupération de la session' });
          return false;
        }
      } else {
        console.log('Failed to join session:', sessionId);
        dispatch({ type: 'SET_ERROR', payload: 'Impossible de rejoindre la session. Vérifiez le code ou contactez l\'hôte.' });
      }
      return success;
    } catch (error) {
      console.error('Error joining game:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Erreur lors de la connexion à la session' });
      return false;
    }
  };

  const approveParticipant = async (userId: string): Promise<boolean> => {
    if (!state.currentSession || !state.currentUser?.isHost) return false;
    
    const success = await ServerGameSessionService.approveParticipant(
      state.currentSession.id,
      userId,
      state.currentUser.id
    );
    
    if (success) {
      const updatedSession = await ServerGameSessionService.getSession(state.currentSession.id);
      if (updatedSession) {
        dispatch({ type: 'UPDATE_SESSION', payload: updatedSession });
      }
    }
    
    return success;
  };

  const rejectParticipant = async (userId: string): Promise<boolean> => {
    if (!state.currentSession || !state.currentUser?.isHost) return false;
    
    return await ServerGameSessionService.rejectParticipant(
      state.currentSession.id,
      userId,
      state.currentUser.id
    );
  };

  const startGame = async (): Promise<boolean> => {
    if (!state.currentSession || !state.currentUser?.isHost) return false;
    
    return await ServerGameSessionService.startGame(state.currentSession.id, state.currentUser.id);
  };

  const submitAnswer = async (answer: Answer): Promise<boolean> => {
    if (!state.currentSession || !state.currentUser) return false;
    
    return await ServerGameSessionService.submitAnswer(state.currentSession.id, state.currentUser.id, answer);
  };

  const nextQuestion = async (): Promise<boolean> => {
    if (!state.currentSession || !state.currentUser?.isHost) return false;
    
    return await ServerGameSessionService.nextQuestion(state.currentSession.id, state.currentUser.id);
  };

  const leaveGame = () => {
    dispatch({ type: 'CLEAR_SESSION' });
    ServerGameSessionService.clearCurrentUser();
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value: GameContextType = {
    ...state,
    createGame,
    joinGame,
    approveParticipant,
    rejectParticipant,
    startGame,
    submitAnswer,
    nextQuestion,
    leaveGame,
    clearError,
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
}
