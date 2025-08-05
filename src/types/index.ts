export interface Question {
  id: string;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
  all_answers?: string[];
  category: string;
  difficulty: string;
  type: string;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  createdBy: string;
  createdAt: Date;
  isActive: boolean;
  maxParticipants: number;
}

export interface User {
  id: string;
  name: string;
  isHost: boolean;
}

export interface GameSession {
  id: string;
  quiz: Quiz;
  host: User;
  participants: User[];
  pendingParticipants: User[];
  currentQuestionIndex: number;
  scores: { [userId: string]: number };
  isStarted: boolean;
  isFinished: boolean;
}

export interface Answer {
  userId: string;
  questionId: string;
  answer: string;
  isCorrect: boolean;
  timestamp: number;
}

export type QuizCategory = 
  | 'general'
  | 'science'
  | 'history'
  | 'geography'
  | 'entertainment'
  | 'sports';

export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export interface QuizConfig {
  category: QuizCategory;
  difficulty: QuizDifficulty;
  numberOfQuestions: number;
  timePerQuestion: number;
}
