export interface StartGameDto {
  topicId: string;
  difficultyId: string;
}

export interface StartGameResponse {
  gameId: string;
  totalQuestions: number;
  message: string;
}

export interface CurrentQuestion {
  questionId: string;
  statement: string;
  answers: AnswerOption[];
  timeRemainingMs: number;
  questionOrder: number;
  totalQuestions: number;
}

export interface AnswerOption {
  id: string;
  statement: string;
}

export interface AnswerQuestionDto {
  questionId: string;
  answerId: string;
}

export interface AnswerResponse {
  isCorrect: boolean;
  correctAnswer: string | null;
  explanation: string | null;
  scoreObtained: number;
  gameStatus: string;
}

export interface GameResult {
  totalScore: number;
  gameStatus: string;
  answers: GameAnswerDetail[];
}

export interface GameAnswerDetail {
  questionStatement: string;
  yourAnswer: string | null;
  correctAnswer: string | null;
  explanation: string | null;
  isCorrect: boolean;
  timeSpentMs: number;
}
