import { create } from 'zustand';
import { EduState, LearningPath, StageProgress, ExamResult } from '../types/education';
import { audioManager } from '../engine/AudioManager';

const createDefaultStages = (): Record<string, StageProgress> => ({
  1: { unlocked: true, completed: false, score: 0, passed: false, attemptsCount: 0, bestScore: 0, rewardClaimed: false, weakObjectives: [] },
  2: { unlocked: false, completed: false, score: 0, passed: false, attemptsCount: 0, bestScore: 0, rewardClaimed: false, weakObjectives: [] },
  3: { unlocked: false, completed: false, score: 0, passed: false, attemptsCount: 0, bestScore: 0, rewardClaimed: false, weakObjectives: [] },
  4: { unlocked: false, completed: false, score: 0, passed: false, attemptsCount: 0, bestScore: 0, rewardClaimed: false, weakObjectives: [] },
  5: { unlocked: false, completed: false, score: 0, passed: false, attemptsCount: 0, bestScore: 0, rewardClaimed: false, weakObjectives: [] },
});

export const useEduStore = create<EduState>((set, get) => ({
  uxStagesProgress: createDefaultStages(),
  uiStagesProgress: createDefaultStages(),
  examResults: [],
  activeStageId: null,
  activeExamType: null,
  practiceExamAvailable: { ux: true, ui: true },

  unlockNextStage: (path: LearningPath, currentStage: number) => {
    const nextStage = currentStage + 1;
    if (nextStage > 5) return;

    set((state) => {
      const progressKey = path === 'ux' ? 'uxStagesProgress' : 'uiStagesProgress';
      const stages = { ...state[progressKey] };
      if (stages[nextStage]) {
        stages[nextStage] = {
          ...stages[nextStage],
          unlocked: true,
        };
      }
      return { [progressKey]: stages };
    });
  },

  recordStageAssessmentResult: (path: LearningPath, stageNumber: number, score: number, weakObjectives: string[]) => {
    const passed = score >= 70; // 70% threshold

    set((state) => {
      const progressKey = path === 'ux' ? 'uxStagesProgress' : 'uiStagesProgress';
      const stages = { ...state[progressKey] };
      const current = stages[stageNumber];

      const bestScore = Math.max(current.bestScore, score);
      const attemptsCount = current.attemptsCount + 1;

      stages[stageNumber] = {
        ...current,
        completed: passed || current.completed,
        passed: passed || current.passed,
        score,
        bestScore,
        attemptsCount,
        weakObjectives,
        completedAt: passed ? Date.now() : current.completedAt,
      };

      // If passed, unlock next stage in sequence
      if (passed && stageNumber < 5) {
        stages[stageNumber + 1] = {
          ...stages[stageNumber + 1],
          unlocked: true,
        };
      }

      return { [progressKey]: stages };
    });

    if (passed) {
      audioManager.playSuccess();
    }

    return passed;
  },

  recordExamResult: (result: ExamResult) => {
    set((state) => ({
      examResults: [...state.examResults, result],
    }));

    if (result.passed) {
      audioManager.playSuccess();
    }
  },

  canTakeFinalExam: () => {
    const state = get();
    // Must have passed UX Comprehensive Exam and UI Comprehensive Exam
    const hasPassedUxExam = state.examResults.some((r) => r.examType === 'ux_comprehensive' && r.passed);
    const hasPassedUiExam = state.examResults.some((r) => r.examType === 'ui_comprehensive' && r.passed);
    return hasPassedUxExam && hasPassedUiExam;
  },

  resetProgress: () => {
    set({
      uxStagesProgress: createDefaultStages(),
      uiStagesProgress: createDefaultStages(),
      examResults: [],
      activeStageId: null,
      activeExamType: null,
      practiceExamAvailable: { ux: true, ui: true },
    });
  },
}));

