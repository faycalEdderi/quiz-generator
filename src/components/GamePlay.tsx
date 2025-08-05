import React, { useState, useEffect } from 'react';
import { GameSession, Answer } from '../types';
import { useGame } from '../context/GameContext';
import './GamePlay.css';

interface GamePlayProps {
  session: GameSession;
}

export default function GamePlay({ session }: GamePlayProps) {
  const { currentUser, submitAnswer, nextQuestion } = useGame();
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);

  const currentQuestion = session.quiz.questions[session.currentQuestionIndex];
  const isHost = currentUser?.isHost || false;
  const progress = ((session.currentQuestionIndex + 1) / session.quiz.questions.length) * 100;

  useEffect(() => {
    // Reset state for new question
    setSelectedAnswer(null);
    setHasAnswered(false);
    setShowCorrectAnswer(false);
    setTimeLeft(30);
  }, [session.currentQuestionIndex]);

  useEffect(() => {
    if (timeLeft > 0 && !hasAnswered) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !hasAnswered) {
      // Time's up, automatically submit empty answer
      handleAnswerSubmit('');
    }
  }, [timeLeft, hasAnswered]);

  const handleAnswerSelect = (answer: string) => {
    if (!hasAnswered) {
      setSelectedAnswer(answer);
    }
  };

  const handleAnswerSubmit = async (answer: string) => {
    if (hasAnswered || !currentUser) return;

    const isCorrect = answer === currentQuestion.correct_answer;
    
    const answerObj: Answer = {
      userId: currentUser.id,
      questionId: currentQuestion.id,
      answer,
      isCorrect,
      timestamp: Date.now(),
    };

    await submitAnswer(answerObj);
    setHasAnswered(true);
    setShowCorrectAnswer(true);
  };

  const handleNextQuestion = async () => {
    await nextQuestion();
  };

  const getAnswerClass = (answer: string) => {
    if (!showCorrectAnswer) {
      return selectedAnswer === answer ? 'selected' : '';
    }
    
    if (answer === currentQuestion.correct_answer) {
      return 'correct';
    }
    
    if (selectedAnswer === answer && answer !== currentQuestion.correct_answer) {
      return 'incorrect';
    }
    
    return '';
  };

  const getScoreboardEntries = () => {
    return Object.entries(session.scores)
      .map(([userId, score]) => {
        const participant = session.participants.find(p => p.id === userId);
        return { name: participant?.name || 'Inconnu', score };
      })
      .sort((a, b) => b.score - a.score);
  };

  if (session.isFinished) {
    const scoreboard = getScoreboardEntries();
    return (
      <div className="game-container">
        <div className="game-card">
          <div className="game-finished">
            <h2>🏆 Quiz Terminé !</h2>
            <div className="final-scoreboard">
              <h3>🏅 Classement Final</h3>
              <div className="scoreboard-list">
                {scoreboard.map((entry, index) => (
                  <div key={entry.name} className={`score-entry rank-${index + 1}`}>
                    <span className="rank">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                    </span>
                    <span className="player-name">{entry.name}</span>
                    <span className="final-score">{entry.score} pts</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="game-stats">
              <div className="stat">
                <span className="stat-value">{session.quiz.questions.length}</span>
                <span className="stat-label">Questions</span>
              </div>
              <div className="stat">
                <span className="stat-value">{session.participants.length}</span>
                <span className="stat-label">Joueurs</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <div className="game-card">
        <div className="game-header">
          <div className="progress-section">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="progress-text">
              Question {session.currentQuestionIndex + 1} sur {session.quiz.questions.length}
            </span>
          </div>
          
          <div className="timer-section">
            <div className={`timer ${timeLeft <= 10 ? 'urgent' : ''}`}>
              ⏱️ {timeLeft}s
            </div>
          </div>
        </div>

        <div className="question-section">
          <h2 className="question-text" dangerouslySetInnerHTML={{ __html: currentQuestion.question }} />
          
          <div className="answers-grid">
            {currentQuestion.all_answers?.map((answer, index) => (
              <button
                key={index}
                className={`answer-button ${getAnswerClass(answer)}`}
                onClick={() => handleAnswerSelect(answer)}
                disabled={hasAnswered}
                dangerouslySetInnerHTML={{ __html: answer }}
              />
            ))}
          </div>

          {selectedAnswer && !hasAnswered && (
            <div className="submit-section">
              <button
                className="btn btn-submit"
                onClick={() => handleAnswerSubmit(selectedAnswer)}
              >
                ✅ Confirmer la réponse
              </button>
            </div>
          )}

          {showCorrectAnswer && (
            <div className="answer-feedback">
              <div className={`feedback ${selectedAnswer === currentQuestion.correct_answer ? 'correct' : 'incorrect'}`}>
                {selectedAnswer === currentQuestion.correct_answer ? (
                  <span>🎉 Bonne réponse ! +10 points</span>
                ) : (
                  <span>❌ Mauvaise réponse. La bonne réponse était : <strong dangerouslySetInnerHTML={{ __html: currentQuestion.correct_answer }} /></span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="game-sidebar">
          <div className="scoreboard">
            <h3>🏆 Scores</h3>
            <div className="score-list">
              {getScoreboardEntries().map((entry, index) => (
                <div key={entry.name} className="score-item">
                  <span className="player-name">{entry.name}</span>
                  <span className="score">{entry.score}</span>
                </div>
              ))}
            </div>
          </div>

          {isHost && showCorrectAnswer && (
            <div className="host-controls">
              <button
                className="btn btn-next"
                onClick={handleNextQuestion}
              >
                {session.currentQuestionIndex < session.quiz.questions.length - 1 
                  ? '➡️ Question suivante' 
                  : '🏁 Terminer le quiz'}
              </button>
            </div>
          )}

          {!isHost && showCorrectAnswer && (
            <div className="waiting-next">
              ⏳ En attente de la prochaine question...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
