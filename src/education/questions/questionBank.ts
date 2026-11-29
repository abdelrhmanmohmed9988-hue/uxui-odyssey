import { Question, LearningPath } from '../../types/education';
import { UX_QUESTIONS } from './uxQuestions';
import { UI_QUESTIONS } from './uiQuestions';

let dynamicQuestionBank: Question[] = [...UX_QUESTIONS, ...UI_QUESTIONS];

export class QuestionBankManager {
  public static getAllQuestions(): Question[] {
    return dynamicQuestionBank;
  }

  public static getQuestionsByStage(path: LearningPath, stage: number): Question[] {
    return dynamicQuestionBank.filter((q) => q.path === path && q.stage === stage);
  }

  /**
   * Shuffles question options using the Fisher-Yates algorithm,
   * ensuring that English and Arabic options stay perfectly synchronized,
   * and updating the correctAnswer index to point to the new location.
   */
  public static shuffleQuestionOptions(q: Question): Question {
    if (!q.optionsEn || q.optionsEn.length <= 1) {
      return { ...q };
    }

    const n = q.optionsEn.length;
    const indices = Array.from({ length: n }, (_, i) => i);

    // Fisher-Yates shuffle on indices
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    const newOptionsEn = indices.map((idx) => q.optionsEn[idx]);
    const newOptionsAr = indices.map((idx) => q.optionsAr[idx]);

    let newCorrectAnswer = q.correctAnswer;
    if (typeof q.correctAnswer === 'number') {
      newCorrectAnswer = indices.indexOf(q.correctAnswer);
    }

    return {
      ...q,
      optionsEn: newOptionsEn,
      optionsAr: newOptionsAr,
      correctAnswer: newCorrectAnswer,
    };
  }

  /**
   * Generates a randomized assessment for a specific stage.
   * Shuffles options for every question to eliminate option-position bias.
   */
  public static getStageAssessmentQuestions(path: LearningPath, stage: number, targetCount: number = 20): Question[] {
    const stagePool = dynamicQuestionBank.filter((q) => q.path === path && q.stage === stage);
    if (stagePool.length === 0) {
      const pathPool = dynamicQuestionBank.filter((q) => q.path === path);
      return this.sampleAndRandomize(pathPool, targetCount);
    }

    return this.sampleAndRandomize(stagePool, targetCount);
  }

  /**
   * Generates Comprehensive Exam Questions (30 questions for UX or UI).
   * Draws unique questions across all stages and applies Fisher-Yates option shuffling.
   */
  public static getPathComprehensiveExam(path: LearningPath, count: number = 30): Question[] {
    const pool = dynamicQuestionBank.filter((q) => q.path === path);
    return this.sampleAndRandomize(pool, count);
  }

  /**
   * Generates Final Master Exam Questions (60 questions: 30 UX + 30 UI).
   */
  public static getFinalMasterExam(totalCount: number = 60): Question[] {
    const half = Math.floor(totalCount / 2);
    const uxQs = this.getPathComprehensiveExam('ux', half);
    const uiQs = this.getPathComprehensiveExam('ui', half);
    const combined = [...uxQs, ...uiQs];
    return this.shuffleArray(combined);
  }

  /**
   * Sampling algorithm ensuring questions are shuffled, non-duplicated when pool is sufficient,
   * and every question's options are randomized with Fisher-Yates.
   */
  private static sampleAndRandomize(sourcePool: Question[], targetCount: number): Question[] {
    if (sourcePool.length === 0) return [];

    let pool = this.shuffleArray([...sourcePool]);

    // If source pool has enough questions, take unique questions without duplicates
    if (sourcePool.length >= targetCount) {
      return pool.slice(0, targetCount).map((q) => this.shuffleQuestionOptions(q));
    }

    const result: Question[] = [];
    while (result.length < targetCount) {
      for (const q of pool) {
        if (result.length >= targetCount) break;
        result.push(this.shuffleQuestionOptions(q));
      }
      pool = this.shuffleArray([...sourcePool]);
    }

    return result.slice(0, targetCount);
  }

  private static shuffleArray<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // =========================================================================
  // TEACHER DASHBOARD CRUD METHODS
  // =========================================================================

  public static addQuestion(newQuestion: Question) {
    dynamicQuestionBank.push(newQuestion);
  }

  public static updateQuestion(id: string, updated: Partial<Question>) {
    const idx = dynamicQuestionBank.findIndex((q) => q.id === id);
    if (idx !== -1) {
      dynamicQuestionBank[idx] = { ...dynamicQuestionBank[idx], ...updated };
    }
  }

  public static deleteQuestion(id: string) {
    dynamicQuestionBank = dynamicQuestionBank.filter((q) => q.id !== id);
  }
}
