import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Quiz, QuizCategory, QuizDifficulty, QuizConfig, User } from '../types';
import { QuizAPIService } from '../services/quizAPI';
import './QuizCreator.css';

interface QuizCreatorProps {
  user: User;
  onQuizCreated: (quiz: Quiz) => void;
  onBack: () => void;
}

export default function QuizCreator({ user, onQuizCreated, onBack }: QuizCreatorProps) {
  const [config, setConfig] = useState<QuizConfig>({
    category: 'general',
    difficulty: 'medium',
    numberOfQuestions: 10,
    timePerQuestion: 30,
  });
  const [quizInfo, setQuizInfo] = useState({
    title: '',
    description: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categories: { value: QuizCategory; label: string }[] = [
    { value: 'general', label: 'Culture Générale' },
    { value: 'science', label: 'Sciences & Nature' },
    { value: 'history', label: 'Histoire' },
    { value: 'geography', label: 'Géographie' },
    { value: 'entertainment', label: 'Divertissement' },
    { value: 'sports', label: 'Sports' },
  ];

  const difficulties: { value: QuizDifficulty; label: string }[] = [
    { value: 'easy', label: 'Facile' },
    { value: 'medium', label: 'Moyen' },
    { value: 'hard', label: 'Difficile' },
  ];

  const handleCreateQuiz = async () => {
    if (!quizInfo.title.trim()) {
      setError('Veuillez entrer un titre pour le quiz');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const questions = await QuizAPIService.fetchQuestions(
        config.category,
        config.difficulty,
        config.numberOfQuestions
      );

      const quiz: Quiz = {
        id: uuidv4(),
        title: quizInfo.title.trim(),
        description: quizInfo.description.trim(),
        questions,
        createdBy: user.id,
        createdAt: new Date(),
        isActive: true,
        maxParticipants: 50,
      };

      onQuizCreated(quiz);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la création du quiz');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="quiz-creator-container">
      <div className="quiz-creator-card">
        <h2>🎲 Créer un Nouveau Quiz</h2>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="form-section">
          <h3>Informations du Quiz</h3>
          <div className="form-group">
            <label htmlFor="title">Titre du Quiz *</label>
            <input
              id="title"
              type="text"
              value={quizInfo.title}
              onChange={(e) => setQuizInfo({ ...quizInfo, title: e.target.value })}
              placeholder="Ex: Quiz Science Amusant"
              maxLength={100}
            />
          </div>
          <div className="form-group">
            <label htmlFor="description">Description (optionnelle)</label>
            <textarea
              id="description"
              value={quizInfo.description}
              onChange={(e) => setQuizInfo({ ...quizInfo, description: e.target.value })}
              placeholder="Décrivez brièvement votre quiz..."
              maxLength={500}
              rows={3}
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Configuration du Quiz</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Catégorie</label>
              <select
                id="category"
                value={config.category}
                onChange={(e) => setConfig({ ...config, category: e.target.value as QuizCategory })}
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="difficulty">Difficulté</label>
              <select
                id="difficulty"
                value={config.difficulty}
                onChange={(e) => setConfig({ ...config, difficulty: e.target.value as QuizDifficulty })}
              >
                {difficulties.map((diff) => (
                  <option key={diff.value} value={diff.value}>
                    {diff.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="numberOfQuestions">Nombre de Questions</label>
              <select
                id="numberOfQuestions"
                value={config.numberOfQuestions}
                onChange={(e) => setConfig({ ...config, numberOfQuestions: parseInt(e.target.value) })}
              >
                <option value={5}>5 questions</option>
                <option value={10}>10 questions</option>
                <option value={15}>15 questions</option>
                <option value={20}>20 questions</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="timePerQuestion">Temps par Question</label>
              <select
                id="timePerQuestion"
                value={config.timePerQuestion}
                onChange={(e) => setConfig({ ...config, timePerQuestion: parseInt(e.target.value) })}
              >
                <option value={15}>15 secondes</option>
                <option value={30}>30 secondes</option>
                <option value={45}>45 secondes</option>
                <option value={60}>1 minute</option>
              </select>
            </div>
          </div>
        </div>

        <div className="button-group">
          <button
            onClick={handleCreateQuiz}
            className="btn btn-primary"
            disabled={isLoading}
          >
            {isLoading ? '⏳ Création en cours...' : '🚀 Créer le Quiz'}
          </button>
          <button onClick={onBack} className="btn btn-secondary">
            ← Retour
          </button>
        </div>
      </div>
    </div>
  );
}
