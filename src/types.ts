export interface Subject {
  id: string;
  name: string;
  category: 'TPS' | 'Literasi' | 'Penalaran';
  description: string;
  subtopics: string[];
}

export interface Question {
  id: string;
  text: string;
  type?: 'single-choice' | 'true-false' | 'multi-select' | 'short-answer';
  options: { key: string; text: string }[];
  correctAnswer: string;
  statements?: { id: string; text: string; correctAnswer: 'Benar' | 'Salah' }[];
  explanation: string;
  subjectId: string;
  isCorrectRef?: boolean;
  userAnswerRef?: any;
}

export interface UniversityMajor {
  id: string;
  universityName: string;
  majorName: string;
  degree: 'S1' | 'D4';
  category: 'Saintek' | 'Soshum' | 'Campuran';
  capacity: number;
  applicants: number;
  passingScoreTarget: number;
  tightnessPercentage: number;
}

export interface TryoutSession {
  id: string;
  subjectName: string;
  totalQuestions: number;
  score: number;
  timestamp: string;
  status: 'Completed' | 'In Progress';
}

export interface Message {
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface TargetKampus {
  choice1: UniversityMajor | null;
  choice2: UniversityMajor | null;
}

export interface ErrorBankItem {
  id: string;
  question: Question;
  subtopic: string;
  userAnswer: 'A' | 'B' | 'C' | 'D' | 'E' | '';
  status: 'Belum Tuntas' | 'Tuntas';
  attemptCount: number;
}

export interface BookmarkedQuestion {
  id: string;
  question: Question;
  notes: string;
  savedAt: string;
}

export interface UserSession {
  id: string;
  email: string;
  name?: string;
}

export interface AuthState {
  user: UserSession | null;
  loading: boolean;
  error: string | null;
  isSupabaseConnected: boolean;
}

