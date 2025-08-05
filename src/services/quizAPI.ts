import axios from 'axios';
import { Question, QuizCategory, QuizDifficulty } from '../types';

const API_BASE_URL = 'https://opentdb.com';

// Mapping des catégories vers les IDs de l'API
const CATEGORY_MAPPING: { [key in QuizCategory]: number } = {
  general: 9,
  science: 17,
  history: 23,
  geography: 22,
  entertainment: 11,
  sports: 21,
};

export interface TriviaAPIResponse {
  response_code: number;
  results: {
    category: string;
    type: string;
    difficulty: string;
    question: string;
    correct_answer: string;
    incorrect_answers: string[];
  }[];
}

export class QuizAPIService {
  static async fetchQuestions(
    category: QuizCategory,
    difficulty: QuizDifficulty,
    amount: number = 10
  ): Promise<Question[]> {
    try {
      const categoryId = CATEGORY_MAPPING[category];
      const url = `${API_BASE_URL}/api.php`;
      
      const params = {
        amount,
        category: categoryId,
        difficulty,
        type: 'multiple',
        encode: 'url3986'
      };

      const response = await axios.get<TriviaAPIResponse>(url, { params });
      
      if (response.data.response_code !== 0) {
        throw new Error('Failed to fetch questions from API');
      }

      return response.data.results.map((item, index) => {
        const question = decodeURIComponent(item.question);
        const correctAnswer = decodeURIComponent(item.correct_answer);
        const incorrectAnswers = item.incorrect_answers.map(answer => 
          decodeURIComponent(answer)
        );
        
        // Mélanger les réponses
        const allAnswers = [...incorrectAnswers, correctAnswer].sort(() => Math.random() - 0.5);

        return {
          id: `q_${Date.now()}_${index}`,
          question,
          correct_answer: correctAnswer,
          incorrect_answers: incorrectAnswers,
          all_answers: allAnswers,
          category: decodeURIComponent(item.category),
          difficulty: item.difficulty,
          type: item.type,
        };
      });
    } catch (error) {
      console.error('Error fetching questions:', error);
      throw new Error('Unable to fetch quiz questions. Please try again.');
    }
  }

  static async getCategories(): Promise<{ id: number; name: string }[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api_category.php`);
      return response.data.trivia_categories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }
}
