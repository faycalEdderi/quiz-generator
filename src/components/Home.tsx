import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../types';
import { GameSessionService } from '../services/gameSession';
import './Home.css';

interface HomeProps {
  onCreateQuiz: (user: User) => void;
  onJoinQuiz: (sessionId: string, user: User) => void;
}

export default function Home({ onCreateQuiz, onJoinQuiz }: HomeProps) {
  const [userName, setUserName] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu');
  const [activeSessions, setActiveSessions] = useState<any[]>([]);

  // Charger les sessions actives pour le débogage
  useEffect(() => {
    const sessions = GameSessionService.getAllSessions();
    setActiveSessions(sessions.filter(s => !s.isFinished));
  }, [mode]);

  const handleCreateQuiz = () => {
    if (!userName.trim()) {
      alert('Veuillez entrer votre nom');
      return;
    }

    const user: User = {
      id: uuidv4(),
      name: userName.trim(),
      isHost: true,
    };

    onCreateQuiz(user);
  };

  const handleJoinQuiz = () => {
    if (!userName.trim()) {
      alert('Veuillez entrer votre nom');
      return;
    }

    if (!sessionId.trim()) {
      alert('Veuillez entrer le code de la session');
      return;
    }

    const user: User = {
      id: uuidv4(),
      name: userName.trim(),
      isHost: false,
    };

    console.log('Tentative de connexion à la session:', sessionId.trim().toUpperCase());
    onJoinQuiz(sessionId.trim().toUpperCase(), user);
  };

  const handleTestSession = () => {
    // Créer une session de test
    const testUser: User = {
      id: uuidv4(),
      name: 'Testeur',
      isHost: true,
    };
    onCreateQuiz(testUser);
  };

  if (mode === 'create') {
    return (
      <div className="home-container">
        <div className="home-card">
          <h1>Créer un Quiz</h1>
          <div className="form-group">
            <label htmlFor="userName">Votre nom :</label>
            <input
              id="userName"
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Entrez votre nom"
              maxLength={50}
            />
          </div>
          <div className="button-group">
            <button onClick={handleCreateQuiz} className="btn btn-primary">
              Créer le Quiz
            </button>
            <button onClick={() => setMode('menu')} className="btn btn-secondary">
              Retour
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'join') {
    return (
      <div className="home-container">
        <div className="home-card">
          <h1>Rejoindre un Quiz</h1>
          <div className="form-group">
            <label htmlFor="userName">Votre nom :</label>
            <input
              id="userName"
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Entrez votre nom"
              maxLength={50}
            />
          </div>
          <div className="form-group">
            <label htmlFor="sessionId">Code de la session :</label>
            <input
              id="sessionId"
              type="text"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value.toUpperCase())}
              placeholder="Code à 6 caractères"
              maxLength={8}
            />
          </div>
          
          {/* Affichage des sessions actives pour le débogage */}
          {activeSessions.length > 0 && (
            <div className="debug-sessions">
              <h4>Sessions actives (pour test) :</h4>
              <div className="sessions-list">
                {activeSessions.map((session) => (
                  <div key={session.id} className="session-item">
                    <span 
                      className="session-code"
                      onClick={() => setSessionId(session.id)}
                      style={{ cursor: 'pointer', color: '#007bff', textDecoration: 'underline' }}
                    >
                      {session.id}
                    </span>
                    <span className="session-title">- {session.quiz.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="button-group">
            <button onClick={handleJoinQuiz} className="btn btn-primary">
              Rejoindre
            </button>
            <button onClick={() => setMode('menu')} className="btn btn-secondary">
              Retour
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      <div className="home-card">
        <h1>🎯 Générateur de Quiz</h1>
        <p>Créez et participez à des quiz interactifs en temps réel !</p>
        
        <div className="button-group">
          <button onClick={() => setMode('create')} className="btn btn-primary">
            🎲 Créer un Quiz
          </button>
          <button onClick={() => setMode('join')} className="btn btn-secondary">
            🎮 Rejoindre un Quiz
          </button>
          <button onClick={handleTestSession} className="btn btn-test">
            🧪 Session de Test
          </button>
        </div>

        <div className="features">
          <h3>Fonctionnalités :</h3>
          <ul>
            <li>✨ Questions générées automatiquement</li>
            <li>🏆 Comptabilisation des scores en temps réel</li>
            <li>👥 Système d'approbation des participants</li>
            <li>⚡ Aucune inscription requise</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
