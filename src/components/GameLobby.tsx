import React, { useState } from 'react';
import { GameSession } from '../types';
import { useGame } from '../context/GameContext';
import './GameLobby.css';

interface GameLobbyProps {
  session: GameSession;
}

export default function GameLobby({ session }: GameLobbyProps) {
  const { currentUser, approveParticipant, rejectParticipant, startGame } = useGame();
  const [sessionCode] = useState(session.id); // Utiliser directement l'ID de session

  const handleApproveParticipant = async (userId: string) => {
    await approveParticipant(userId);
  };

  const handleRejectParticipant = async (userId: string) => {
    await rejectParticipant(userId);
  };

  const handleStartGame = async () => {
    if (session.participants.length < 1) {
      alert('Au moins un participant est requis pour démarrer le jeu');
      return;
    }
    await startGame();
  };

  const copySessionCode = () => {
    navigator.clipboard.writeText(sessionCode).then(() => {
      alert('Code copié dans le presse-papiers !');
    });
  };

  const isHost = currentUser?.isHost || false;
  const canStart = isHost && session.participants.length >= 1;

  return (
    <div className="lobby-container">
      <div className="lobby-card">
        <div className="lobby-header">
          <h2>🎯 {session.quiz.title}</h2>
          {session.quiz.description && (
            <p className="quiz-description">{session.quiz.description}</p>
          )}
          
          <div className="session-info">
            <div className="session-code">
              <span>Code de la session:</span>
              <div className="code-display" onClick={copySessionCode}>
                {sessionCode}
                <span className="copy-hint">📋 Cliquez pour copier</span>
              </div>
            </div>
            
            <div className="quiz-stats">
              <div className="stat">
                <span className="stat-label">Questions:</span>
                <span className="stat-value">{session.quiz.questions.length}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Catégorie:</span>
                <span className="stat-value">{session.quiz.questions[0]?.category || 'Mixte'}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Difficulté:</span>
                <span className="stat-value">{session.quiz.questions[0]?.difficulty || 'Moyen'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="participants-section">
          <h3>👥 Participants ({session.participants.length})</h3>
          <div className="participants-list">
            {session.participants.map((participant) => (
              <div key={participant.id} className="participant-item">
                <span className="participant-name">
                  {participant.name}
                  {participant.isHost && <span className="host-badge">👑 Hôte</span>}
                </span>
                <span className="participant-status">✅ Connecté</span>
              </div>
            ))}
          </div>
        </div>

        {session.pendingParticipants.length > 0 && isHost && (
          <div className="pending-section">
            <h3>⏳ En attente d'approbation ({session.pendingParticipants.length})</h3>
            <div className="pending-list">
              {session.pendingParticipants.map((participant) => (
                <div key={participant.id} className="pending-item">
                  <span className="participant-name">{participant.name}</span>
                  <div className="pending-actions">
                    <button
                      onClick={() => handleApproveParticipant(participant.id)}
                      className="btn btn-approve"
                    >
                      ✅ Accepter
                    </button>
                    <button
                      onClick={() => handleRejectParticipant(participant.id)}
                      className="btn btn-reject"
                    >
                      ❌ Refuser
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isHost && session.pendingParticipants.find(p => p.id === currentUser?.id) && (
          <div className="waiting-approval">
            <div className="waiting-message">
              ⏳ En attente de l'approbation de l'hôte...
            </div>
          </div>
        )}

        <div className="lobby-actions">
          {isHost ? (
            <div className="host-actions">
              <button
                onClick={handleStartGame}
                className={`btn btn-start ${canStart ? 'btn-primary' : 'btn-disabled'}`}
                disabled={!canStart}
              >
                🚀 Commencer le Quiz
              </button>
              <p className="start-hint">
                {session.participants.length < 1
                  ? 'Au moins un participant est requis'
                  : `Prêt à commencer avec ${session.participants.length} participant(s)`}
              </p>
            </div>
          ) : (
            <div className="participant-waiting">
              <div className="waiting-host">
                ⏳ En attente que l'hôte démarre le quiz...
              </div>
            </div>
          )}
        </div>

        <div className="lobby-instructions">
          <h4>📋 Instructions:</h4>
          <ul>
            <li>Partagez le code de session avec vos amis</li>
            <li>L'hôte peut accepter ou refuser les nouveaux participants</li>
            <li>Une fois que tout le monde est prêt, l'hôte peut démarrer le quiz</li>
            <li>Les scores seront comptabilisés en temps réel</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
