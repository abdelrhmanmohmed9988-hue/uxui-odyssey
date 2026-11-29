import React, { useState } from 'react';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { getTranslation } from '../../i18n';
import { GraduationCap, Volume2, VolumeX, ArrowRight, X, Sparkles } from 'lucide-react';
import { audioManager } from '../../engine/AudioManager';

interface RemediationModalProps {
  isOpen: boolean;
  onClose: () => void;
  weakTopics: string[];
  onRetakeExam: () => void;
}

export const RemediationModal: React.FC<RemediationModalProps> = ({
  isOpen,
  onClose,
  weakTopics,
  onRetakeExam,
}) => {
  const { language } = useSettingsStore();
  const [isSpeaking, setIsSpeaking] = useState(false);

  if (!isOpen) return null;

  const t = (key: string, params?: Record<string, string | number>) => getTranslation(language, key, params);

  const teacherGreeting = language === 'ar' ? t('remediation.teacher_greeting') : t('remediation.teacher_greeting');

  const handleToggleVoice = () => {
    if (isSpeaking) {
      audioManager.stopTeacherSpeech();
      setIsSpeaking(false);
    } else {
      audioManager.speakTeacherExplanation(teacherGreeting, language);
      setIsSpeaking(true);
    }
  };

  const handleClose = () => {
    audioManager.stopTeacherSpeech();
    setIsSpeaking(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-2xl max-h-[90vh] p-6 rounded-2xl hud-panel hud-glow border border-purple-500/50 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/40">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                {language === 'ar' ? 'معالجة تعليمية تفاعلية' : 'Interactive Learning Remediation'}
              </span>
              <h3 className="text-lg font-bold text-white">{t('remediation.title')}</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleVoice}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                isSpeaking
                  ? 'bg-purple-600 text-white border-purple-400 animate-pulse'
                  : 'bg-slate-800 text-purple-300 border-purple-500/40 hover:bg-slate-700'
              }`}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isSpeaking ? (language === 'ar' ? 'إيقاف صوت المرشد' : 'Stop Teacher Voice') : (language === 'ar' ? 'استماع للمرشد' : 'Teacher Voice')}</span>
            </button>

            <button
              onClick={handleClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-1">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-purple-500/30 flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white shrink-0 shadow">
              PR
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold text-purple-300">{t('remediation.teacher_name')}</div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic">
                "{teacherGreeting}"
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{t('remediation.weak_topics')}</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
              {(weakTopics.length > 0 ? weakTopics : ['WCAG Accessibility Standards', 'Usability Heuristics']).map(
                (topic, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs text-slate-200 font-medium flex items-center gap-2"
                  >
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    <span>{topic}</span>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs text-slate-300 leading-relaxed">
            <h5 className="font-bold text-white text-sm">
              {language === 'ar' ? 'مبادئ تصميمية جوهرية يجب تذكرها:' : 'Key Principles to Remember:'}
            </h5>
            <p>
              • <strong>{language === 'ar' ? 'قواعد جاكوب نيلسن العشر:' : 'Jakob Nielsen’s 10 Heuristics:'}</strong> {language === 'ar' ? 'التركيز على منع الأخطاء (#5) ووضوح حالة النظام (#1). إبقاء المستخدم على علم دائم بما يجري مع تغذية راجعة فورية.' : 'Focus on Error Prevention (#5) and Visibility of System Status (#1). Keep the user informed with clear, actionable feedback.'}
            </p>
            <p>
              • <strong>{language === 'ar' ? 'تباين الألوان ويسر الوصول:' : 'Color Contrast:'}</strong> {language === 'ar' ? 'نسبة تباين 4.5:1 على الأقل للنصوص القياسية وفق معايير WCAG AA. تجنب استخدام اللون بمفرده لنقل الحالة أو المعنى.' : 'Minimum 4.5:1 ratio for standard text under WCAG AA. Never communicate status through color alone.'}
            </p>
            <p>
              • <strong>{language === 'ar' ? 'التسلسل الهرمي البصري:' : 'Visual Hierarchy:'}</strong> {language === 'ar' ? 'الحجم، التباين، والمساحات البيضاء تقود عين المستخدم. طبّق قاعدة توزيع الألوان 60-30-10 لمنع التشويش البصري.' : 'Scale, contrast, and whitespace guide the eye. Apply the 60-30-10 color distribution to prevent visual noise.'}
            </p>
          </div>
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
              onRetakeExam();
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl theme-accent-btn text-xs font-bold shadow-lg"
          >
            <span>{t('remediation.ready_to_retake')}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
};

