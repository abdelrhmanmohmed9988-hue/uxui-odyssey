import React, { useState, useEffect } from 'react';
import { Question, ExamResult } from '../../types/education';
import { QuestionBankManager } from '../../education/questions/questionBank';
import { useEduStore } from '../../stores/useEduStore';
import { useEconomyStore } from '../../stores/useEconomyStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { getTranslation } from '../../i18n';
import { getMisconceptionHint } from '../../education/misconceptions';
import { 
  Trophy, 
  ArrowRight, 
  GraduationCap, 
  RotateCcw, 
  Clock, 
  Brain,
  X 
} from 'lucide-react';
import { audioManager } from '../../engine/AudioManager';
import confetti from 'canvas-confetti';

interface ComprehensiveExamModalProps {
  examType: ExamResult['examType'] | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenRemediation: (weakTopics: string[]) => void;
}

export const ComprehensiveExamModal: React.FC<ComprehensiveExamModalProps> = ({
  examType,
  isOpen,
  onClose,
  onOpenRemediation,
}) => {
  const { recordExamResult } = useEduStore();
  const { awardRankingPoints, addCurrency } = useEconomyStore();
  const { language } = useSettingsStore();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [examResult, setExamResult] = useState<ExamResult | null>(null);

  useEffect(() => {
    if (isOpen && examType) {
      let qs: Question[] = [];
      if (examType === 'ux_comprehensive') {
        qs = QuestionBankManager.getPathComprehensiveExam('ux', 30);
      } else if (examType === 'ui_comprehensive') {
        qs = QuestionBankManager.getPathComprehensiveExam('ui', 30);
      } else if (examType === 'final_master') {
        qs = QuestionBankManager.getFinalMasterExam(60);
      } else if (examType === 'practice_ux') {
        qs = QuestionBankManager.getPathComprehensiveExam('ux', 15);
      } else {
        qs = QuestionBankManager.getPathComprehensiveExam('ui', 15);
      }

      setQuestions(qs);
      setCurrentIndex(0);
      setUserAnswers({});
      setIsSubmitted(false);
      setStartTime(Date.now());
      setElapsedSeconds(0);
      setExamResult(null);
    }
  }, [isOpen, examType]);

  useEffect(() => {
    if (!isOpen || isSubmitted) return;
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, isSubmitted, startTime]);

  if (!isOpen || !examType || questions.length === 0) return null;

  const t = (key: string, params?: Record<string, string | number>) => getTranslation(language, key, params);

  const currentQ = questions[currentIndex];
  const prompt = language === 'ar' ? currentQ.promptAr : currentQ.promptEn;
  const options = language === 'ar' ? currentQ.optionsAr : currentQ.optionsEn;

  const handleSelectOption = (optIdx: number) => {
    audioManager.playUiClick();
    setUserAnswers((prev) => ({ ...prev, [currentIndex]: optIdx }));
  };

  const handleFinishExam = () => {
    let correct = 0;
    const topicBreakdown: Record<string, { total: number; correct: number }> = {};
    const weakTopics: string[] = [];

    questions.forEach((q, idx) => {
      const topic = q.objectiveId || 'General Design';
      if (!topicBreakdown[topic]) {
        topicBreakdown[topic] = { total: 0, correct: 0 };
      }
      topicBreakdown[topic].total += 1;

      const userChoice = userAnswers[idx];
      if (userChoice === q.correctAnswer) {
        correct++;
        topicBreakdown[topic].correct += 1;
      } else {
        if (!weakTopics.includes(topic)) {
          weakTopics.push(topic);
        }
      }
    });

    const score = Math.round((correct / questions.length) * 100);
    const passed = score >= 70;

    const result: ExamResult = {
      examType,
      score,
      passed,
      totalQuestions: questions.length,
      correctAnswers: correct,
      completedAt: Date.now(),
      timeSpentSeconds: elapsedSeconds,
      topicBreakdown,
      weakTopics,
      recommendationsEn: weakTopics.map((t) => `Review and reinforce concepts in ${t}`),
      recommendationsAr: weakTopics.map((t) => `مراجعة وتعزيز المفاهيم الخاصة بـ ${t}`),
    };

    setExamResult(result);
    setIsSubmitted(true);
    recordExamResult(result);

    if (passed) {
      audioManager.playExamPassed();
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.6 },
      });
      awardRankingPoints(score * 5, 'Comprehensive Exam Victory');
      addCurrency(300, 30, 2);
    } else {
      audioManager.playExamFailed();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-3xl max-h-[92vh] p-6 rounded-2xl hud-panel hud-glow border border-purple-500/50 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">
              {language === 'ar' ? 'اختبار الشهادة الشامل' : 'Comprehensive Certification Examination'}
            </span>
            <h3 className="text-base font-bold text-white capitalize">
              {examType === 'ux_comprehensive'
                ? t('exams.ux_exam_title')
                : examType === 'ui_comprehensive'
                ? t('exams.ui_exam_title')
                : examType === 'final_master'
                ? t('exams.final_exam_title')
                : examType.replace(/_/g, ' ')}
            </h3>
          </div>

          <div className="flex items-center gap-3">
            {!isSubmitted && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-cyan-300">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  {Math.floor(elapsedSeconds / 60)}:{(elapsedSeconds % 60).toString().padStart(2, '0')}
                </span>
              </div>
            )}
            <button
              onClick={() => {
                audioManager.playUiClick();
                onClose();
              }}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto my-4 space-y-4">
          {!isSubmitted ? (
            <>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t('exams.question_of', { current: currentIndex + 1, total: questions.length })}</span>
                <span className="text-cyan-400 font-semibold">{t('exams.passing_score')}</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <p className="text-sm font-semibold text-white leading-relaxed">{prompt}</p>
              </div>

              <div className="space-y-2.5">
                {options.map((opt: string, idx: number) => {
                  const isSelected = userAnswers[currentIndex] === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full p-3.5 rounded-xl border text-left rtl:text-right text-xs sm:text-sm transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-theme-card-hover border-theme-accent text-theme-main font-bold ring-2 ring-theme-accent/40'
                          : 'bg-theme-card border-theme-border text-theme-secondary hover:border-theme-border-strong'
                      }`}
                    >
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            examResult && (
              <div className="space-y-6 text-center py-4">
                <div
                  className={`inline-flex items-center justify-center p-4 rounded-full border shadow-xl ${
                    examResult.passed
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
                      : 'bg-rose-500/20 text-rose-400 border-rose-500/50'
                  }`}
                >
                  {examResult.passed ? <Trophy className="w-12 h-12" /> : <RotateCcw className="w-12 h-12" />}
                </div>

                <div>
                  <h4 className="text-xl font-bold text-white">
                    {examResult.passed ? t('exams.passed_certified') : t('exams.remediation_required')}
                  </h4>
                  <div className="text-4xl font-extrabold font-mono mt-2 text-purple-300">
                    {examResult.score}%
                  </div>
                  <p className="text-xs text-slate-300 mt-2">
                    {t('exams.correct_count', {
                      correct: examResult.correctAnswers,
                      total: examResult.totalQuestions,
                      min: Math.floor(examResult.timeSpentSeconds / 60),
                      sec: examResult.timeSpentSeconds % 60,
                    })}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-left rtl:text-right max-w-md mx-auto space-y-2">
                  <h5 className="text-xs font-bold text-white border-b border-slate-800 pb-1.5">
                    {t('exams.topic_breakdown')}
                  </h5>
                  <div className="space-y-1.5 text-xs">
                    {Object.entries(examResult.topicBreakdown).map(([topic, stats]: [string, any]) => (
                      <div key={topic} className="flex justify-between items-center text-slate-300">
                        <span className="truncate pr-2">{topic}</span>
                        <span className="font-mono font-bold text-cyan-300">
                          {stats.correct} / {stats.total}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Question-by-Question Detailed Exam Audit Review */}
                <div className="text-left rtl:text-right max-w-xl mx-auto space-y-3 pt-2">
                  <h5 className="text-xs font-bold text-white border-b border-slate-800 pb-1 flex items-center justify-between">
                    <span>{t('exams.question_audit')}</span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      {t('exams.review_mistakes')}
                    </span>
                  </h5>
                  <div className="max-h-60 overflow-y-auto space-y-2.5 pr-1">
                    {questions.map((q, idx) => {
                      const ans = userAnswers[idx];
                      const isCorrect = ans === q.correctAnswer;
                      const qPrompt = language === 'ar' ? q.promptAr : q.promptEn;
                      const qOptions = language === 'ar' ? q.optionsAr : q.optionsEn;
                      const qExplanation = language === 'ar' ? q.explanationAr : q.explanationEn;

                      return (
                        <div
                          key={q.id}
                          className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                            isCorrect
                              ? 'bg-emerald-950/30 border-emerald-500/40'
                              : 'bg-rose-950/30 border-rose-500/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-white">
                              {idx + 1}. {qPrompt}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${
                                isCorrect ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {isCorrect ? t('exams.correct_badge') : t('exams.wrong_badge')}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-300 space-y-0.5">
                            <div>
                              <span className="text-slate-400">{t('exams.your_answer')} </span>
                              <span className={isCorrect ? 'text-emerald-300 font-bold' : 'text-rose-300 line-through'}>
                                {ans !== undefined ? qOptions[ans] : t('exams.unanswered')}
                              </span>
                            </div>
                            {!isCorrect && (
                              <div>
                                <span className="text-slate-400">{t('exams.correct_answer_label')} </span>
                                <span className="text-emerald-300 font-bold">
                                  {qOptions[q.correctAnswer as number]}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="p-2 rounded bg-black/40 text-[10px] text-slate-300 border border-white/5">
                            <span className="font-bold text-white">{t('exams.concept_explanation')} </span>
                            {qExplanation}
                          </div>

                          {!isCorrect && q.objectiveId && (
                            <div className="p-2 rounded bg-rose-950/50 text-[10px] text-rose-200 border border-rose-500/30 flex items-start gap-1.5">
                              <Brain className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold">
                                  {language === 'ar' ? 'التشخيص التربوي: ' : 'Pedagogical Diagnostic: '}
                                </span>
                                {getMisconceptionHint(q.objectiveId, language)}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-center gap-3 pt-2">
                  {!examResult.passed && (
                    <button
                      onClick={() => {
                        audioManager.playUiClick();
                        onClose();
                        onOpenRemediation(examResult.weakTopics);
                      }}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg"
                    >
                      <GraduationCap className="w-4 h-4" />
                      <span>{t('exams.enter_remediation')}</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      audioManager.playUiClick();
                      onClose();
                    }}
                    className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700"
                  >
                    {t('nav.close')}
                  </button>
                </div>
              </div>
            )
          )}
        </div>

        {!isSubmitted && (
          <div className="flex items-center justify-between pt-3 border-t border-slate-800">
            <button
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                currentIndex === 0
                  ? 'bg-slate-900 text-slate-600 cursor-not-allowed'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {t('nav.back')}
            </button>

            {currentIndex + 1 < questions.length ? (
              <button
                onClick={() => setCurrentIndex((i) => i + 1)}
                className="flex items-center gap-2 px-5 py-2 rounded-xl theme-accent-btn text-xs font-bold shadow"
              >
                <span>{t('nav.continue')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            ) : (
              <button
                onClick={handleFinishExam}
                className="px-6 py-2.5 rounded-xl theme-accent-btn text-xs font-bold shadow-lg"
              >
                {t('exams.submit')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

