export type ThemeMode = 'system' | 'light' | 'dark';
export type Screen = 'home' | 'learn' | 'words' | 'progress' | 'profile';
export type WordStatus = 'new' | 'learning' | 'recognize' | 'known' | 'review';
export interface User { name: string; patronymic?: string; surname?: string; photo?: string; email: string; passwordHash?: string; currentLevel: 'A0'|'A1'|'A2'|'B1'; goal: string; dailyDuration: number; studyDays: number[]; reminderTime: string; reminderEnabled?: boolean; }
export interface Word { id: string; text: string; translation: string; transcription: string; part: string; example: string; exampleTranslation: string; category: string; topics?: string[]; level: string; status: WordStatus; correct: number; incorrect: number; favorite?: boolean; reviewInterval?: number; nextReviewAt?: number; }
export interface AppState { user: User; onboarded: boolean; theme: ThemeMode; lessonStep: number; completedLessons: number; wordsLearned: number; streak: number; weekly: number[]; words: Word[]; testComplete: boolean; }
