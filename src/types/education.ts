export type LearningPath = 'ux' | 'ui';

export type QuestionType = 
  | 'mcq'
  | 'true_false'
  | 'drag_drop'
  | 'matching'
  | 'error_detection'
  | 'ordering'
  | 'scenario';

export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  path: LearningPath | 'general';
  stage: number; // 1-5, or 0 for comprehensive exams
  objectiveId: string;
  difficulty: QuestionDifficulty;
  type: QuestionType;
  promptEn: string;
  promptAr: string;
  optionsEn: string[];
  optionsAr: string[];
  correctAnswer: number | string | number[]; // index or matching pairs
  explanationEn: string;
  explanationAr: string;
  hintEn: string;
  hintAr: string;
  tags: string[];
}

export interface StageMission {
  stageId: string; // e.g. "ux_1"
  path: LearningPath;
  stageNumber: number; // 1-5
  titleEn: string;
  titleAr: string;
  storyEn: string;
  storyAr: string;
  objectivesEn: string[];
  objectivesAr: string[];
  rewardCoins: number;
  rewardGems: number;
  rewardKeys: number;
  lessonExplanationEn: string;
  lessonExplanationAr: string;
  interactiveDemoId: string;
}

export interface StageProgress {
  unlocked: boolean;
  completed: boolean;
  score: number; // 0 - 100
  passed: boolean; // >= 70%
  completedAt?: number;
  attemptsCount: number;
  bestScore: number;
  rewardClaimed: boolean;
  weakObjectives: string[];
}

export interface ExamResult {
  examType: 'ux_comprehensive' | 'ui_comprehensive' | 'final_master' | 'practice_ux' | 'practice_ui';
  score: number;
  passed: boolean;
  totalQuestions: number;
  correctAnswers: number;
  completedAt: number;
  timeSpentSeconds: number;
  topicBreakdown: Record<string, { total: number; correct: number }>;
  weakTopics: string[];
  recommendationsEn: string[];
  recommendationsAr: string[];
}

export interface EduState {
  uxStagesProgress: Record<string, StageProgress>;
  uiStagesProgress: Record<string, StageProgress>;
  examResults: ExamResult[];
  activeStageId: string | null;
  activeExamType: ExamResult['examType'] | null;
  practiceExamAvailable: { ux: boolean; ui: boolean };
  
  // Actions
  unlockNextStage: (path: LearningPath, currentStage: number) => void;
  recordStageAssessmentResult: (path: LearningPath, stageNumber: number, score: number, weakObjectives: string[]) => boolean;
  recordExamResult: (result: ExamResult) => void;
  canTakeFinalExam: () => boolean;
  resetProgress: () => void;
}

