import React, { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import Home from './components/Home';
import QuizCreator from './components/QuizCreator';
import GameLobby from './components/GameLobby';
import GamePlay from './components/GamePlay';
import { Quiz, User } from './types';
import './App.css';

type AppState = 'home' | 'creating' | 'lobby' | 'playing';

function AppContent() {
  const [appState, setAppState] = useState<AppState>('home');
  const [creatingUser, setCreatingUser] = useState<User | null>(null);
  const { currentSession, createGame, joinGame, error, clearError } = useGame();

  const handleCreateQuiz = (user: User) => {
    setCreatingUser(user);
    setAppState('creating');
  };

  const handleJoinQuiz = async (sessionId: string, user: User) => {
    const success = await joinGame(sessionId, user);
    if (success) {
      setAppState('lobby');
    }
  };

  const handleQuizCreated = async (quiz: Quiz) => {
    if (creatingUser) {
      await createGame(quiz, creatingUser);
      setAppState('lobby');
    }
  };

  const handleBackToHome = () => {
    setAppState('home');
    setCreatingUser(null);
    clearError();
  };

  // Automatically transition to playing when game starts
  React.useEffect(() => {
    if (currentSession?.isStarted && !currentSession.isFinished) {
      setAppState('playing');
    }
  }, [currentSession?.isStarted, currentSession?.isFinished]);

  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <h2>❌ Erreur</h2>
          <p>{error}</p>
          <button onClick={clearError} className="btn btn-primary">
            Réessayer
          </button>
          <button onClick={handleBackToHome} className="btn btn-secondary">
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  switch (appState) {
    case 'creating':
      return (
        <QuizCreator
          user={creatingUser!}
          onQuizCreated={handleQuizCreated}
          onBack={handleBackToHome}
        />
      );
    
    case 'lobby':
      return currentSession ? (
        <GameLobby session={currentSession} />
      ) : (
        <div>Chargement...</div>
      );
    
    case 'playing':
      return currentSession ? (
        <GamePlay session={currentSession} />
      ) : (
        <div>Chargement...</div>
      );
    
    default:
      return (
        <Home
          onCreateQuiz={handleCreateQuiz}
          onJoinQuiz={handleJoinQuiz}
        />
      );
  }
}

function App() {
  return (
    <GameProvider>
      <div className="App">
        <AppContent />
      </div>
    </GameProvider>
  );
}

export default App;
