import React, { useState } from 'react';
import { StageMission } from '../../types/education';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { getTranslation } from '../../i18n';
import { BookOpen, Volume2, VolumeX, ArrowRight, X, Sparkles } from 'lucide-react';
import { audioManager } from '../../engine/AudioManager';
import { InteractiveDemonstrator } from './InteractiveDemonstrator';
import { getEgyptianLessonNarration } from '../../education/egyptianNarration';

interface LessonModalProps {
  stage: StageMission | null;
  isOpen: boolean;
  onClose: () => void;
  onStartAssessment: (stage: StageMission) => void;
}

export const LessonModal: React.FC<LessonModalProps> = ({
  stage,
  isOpen,
  onClose,
  onStartAssessment,
}) => {
  const { language, voiceGender, setVoiceGender } = useSettingsStore();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioMode, setAudioMode] = useState<'podcast' | 'male' | 'female'>('podcast');

  if (!isOpen || !stage) return null;

  const playLessonAudio = (mode: 'podcast' | 'male' | 'female') => {
    audioManager.stopTeacherSpeech();
    const baseText = language === 'ar' ? stage.lessonExplanationAr : stage.lessonExplanationEn;
    const narration = language === 'ar'
      ? getEgyptianLessonNarration(stage.stageId, baseText)
      : baseText;
    audioManager.playLessonPodcast(stage.stageId, mode, () => setIsSpeaking(false), narration);
    setIsSpeaking(true);
  };

  const t = (key: string, params?: Record<string, string | number>) => getTranslation(language, key, params);

  const title = language === 'ar' ? stage.titleAr : stage.titleEn;
  const explanation = language === 'ar' ? stage.lessonExplanationAr : stage.lessonExplanationEn;
  const objectives = language === 'ar' ? stage.objectivesAr : stage.objectivesEn;

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      audioManager.stopTeacherSpeech();
      setIsSpeaking(false);
    } else {
      playLessonAudio(audioMode);
    }
  };

  const handleClose = () => {
    audioManager.stopTeacherSpeech();
    setIsSpeaking(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-2xl max-h-[90vh] p-6 rounded-2xl hud-panel hud-glow border border-emerald-500/40 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                {t('stages.stage')} {stage.stageNumber} • {stage.path.toUpperCase()}
              </span>
              <h3 className="text-lg font-bold text-white leading-tight">{title}</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Podcast / Male / Female Voice Selector next to Listen */}
            <div className="flex items-center rounded-xl bg-theme-card border border-theme-border p-0.5 gap-0.5">
              {[
                { id: 'podcast' as const, label: language === 'ar' ? '💬 حوار صحاب' : '💬 Friends' },
                { id: 'male' as const, label: language === 'ar' ? '👨 رجل' : '👨 Male' },
                { id: 'female' as const, label: language === 'ar' ? '👩 ست' : '👩 Female' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    audioManager.playUiClick();
                    setAudioMode(m.id);
                    if (m.id === 'male' || m.id === 'female') {
                      setVoiceGender(m.id);
                    }
                    // Always start playing when mode is selected (not just if already speaking)
                    playLessonAudio(m.id);
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    audioMode === m.id
                      ? 'theme-accent-btn shadow-sm'
                      : 'text-theme-secondary hover:text-theme-main'
                  }`}
                  title={language === 'ar' ? 'اختر أسلوب الشرح الصوتي' : 'Select Voice Mode'}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              onClick={handleToggleSpeech}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                isSpeaking
                  ? 'bg-emerald-600 text-white border-emerald-400 animate-pulse'
                  : 'bg-slate-800 text-emerald-300 border-emerald-500/40 hover:bg-slate-700'
              }`}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isSpeaking ? (language === 'ar' ? 'إيقاف الصوت' : 'Stop Audio') : (language === 'ar' ? 'استماع للشرح' : 'Listen')}</span>
            </button>

            <button
              onClick={handleClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-1">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
            <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'أهداف التعلم المستهدفة' : 'Target Learning Outcomes'}</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-200 list-disc list-inside">
              {objectives.map((obj: string, i: number) => (
                <li key={i}>{obj}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80 text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line font-normal">
            {explanation}
          </div>

          {/* Interactive Educational Demonstration Lab */}
          <InteractiveDemonstrator
            demoId={stage.interactiveDemoId}
            language={language}
          />
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800">
          <button
            onClick={handleClose}
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold"
          >
            {t('nav.close')}
          </button>

          <button
            onClick={() => {
              handleClose();
              onStartAssessment(stage);
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl theme-accent-btn text-xs shadow-lg transition-transform hover:scale-105 active:scale-95"
          >
            <span>{t('stages.take_assessment')}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
};

