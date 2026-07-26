export interface ExampleSentence {
  en: string;
  kr: string;
}

export interface VocabItem {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meanings: string[];
  examples: ExampleSentence[];
  memoryTip: string;
  synonyms: string[];
  antonyms: string[];
  difficulty: string;
  isMemorized: boolean;
  createdAt: string;
  notes?: string;
  tags?: string[];
  quizCount?: number;
  wrongCount?: number;
}

export interface QuizQuestion {
  id: string;
  word: string;
  type: "meaning" | "sentence" | "synonym" | string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizUserAnswer {
  question: QuizQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface PresetVocabTheme {
  title: string;
  badge: string;
  description: string;
  icon: string;
  words: Array<{
    word: string;
    meanings: string[];
    difficulty: string;
    memoryTip: string;
  }>;
}
