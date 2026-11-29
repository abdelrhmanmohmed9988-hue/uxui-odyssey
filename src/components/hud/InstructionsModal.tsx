import React, { useState } from 'react';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { audioManager } from '../../engine/AudioManager';
import {
  X,
  Keyboard,
  Smartphone,
  Compass,
  Trophy,
  Sparkles,
  BookOpen,
} from 'lucide-react';

interface InstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type GuideSection = 'controls' | 'world' | 'learning';

export const InstructionsModal: React.FC<InstructionsModalProps> = ({ isOpen, onClose }) => {
  const { language } = useSettingsStore();
  const [activeSection, setActiveSection] = useState<GuideSection>('controls');
  const isAr = language === 'ar';

  if (!isOpen) return null;

  const desktopKeys = [
    { key: 'W / A / S / D', label: isAr ? 'الحركة في جميع الاتجاهات' : 'Move in all directions' },
    { key: isAr ? 'الأسهم (Arrows)' : 'Arrow Keys', label: isAr ? 'حركة بديلة' : 'Alternative movement' },
    { key: 'Shift', label: isAr ? 'الجري السريع' : 'Sprint faster' },
    { key: 'Space', label: isAr ? 'القفز' : 'Jump' },
    { key: 'E', label: isAr ? 'التفاعل مع البوابات والمحطات والصناديق' : 'Interact with portals, stations & chests' },
    { key: 'C', label: isAr ? 'تبديل الكاميرا (منظور أول / ثالث)' : 'Toggle Camera (1st / 3rd Person)' },
    { key: isAr ? 'سحب الماوس' : 'Mouse Drag', label: isAr ? 'تدوير الكاميرا بحرية' : 'Orbit camera freely' },
    { key: 'Scroll', label: isAr ? 'تقريب وإبعاد الكاميرا' : 'Zoom camera in/out' },
    { key: 'M / ESC', label: isAr ? 'فتح القائمة الرئيسية' : 'Open Main Menu' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md">
      <div
        className="relative w-full max-w-2xl max-h-[90vh] rounded-2xl hud-panel hud-glow border-2 border-theme-accent shadow-2xl flex flex-col overflow-hidden"
        dir={isAr ? 'rtl' : 'ltr'}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-theme-border bg-theme-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-theme-accent/20 border border-theme-accent/50 flex items-center justify-center text-theme-accent shadow">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-theme-main">
                {isAr ? 'دليل اللعب والتحكم' : 'Gameplay & Controls Guide'}
              </h2>
              <p className="text-xs text-theme-accent font-medium">
                {isAr ? 'رحلة تجربة المستخدم وواجهة المستخدم ثلاثية الأبعاد' : 'UX/UI Odyssey 3D World Manual'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioManager.playUiClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-theme-card-hover text-theme-secondary hover:text-theme-main border border-theme-border transition-colors"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-theme-border bg-slate-950/40 overflow-x-auto">
          {[
            { id: 'controls', label: isAr ? 'أزرار التحكم' : 'Controls', icon: Keyboard },
            { id: 'world', label: isAr ? 'العالم والمناطق' : 'World & Regions', icon: Compass },
            { id: 'learning', label: isAr ? 'التعلّم والمكافآت' : 'Learning & Rewards', icon: Trophy },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioManager.playUiClick();
                  setActiveSection(tab.id as GuideSection);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? 'theme-accent-btn shadow'
                    : 'bg-theme-card text-theme-secondary border border-theme-border hover:bg-theme-card-hover'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {activeSection === 'controls' && (
            <>
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-theme-accent">
                  <Keyboard className="w-4 h-4" />
                  <span>{isAr ? 'التحكم عبر الحاسوب (لوحة المفاتيح والماوس)' : 'Desktop Controls (Keyboard & Mouse)'}</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {desktopKeys.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-theme-card border border-theme-border"
                    >
                      <span className="text-xs text-theme-secondary">{item.label}</span>
                      <span className="px-2 py-1 rounded-lg bg-slate-950/70 border border-theme-accent/40 text-theme-accent font-mono text-[11px] font-bold whitespace-nowrap">
                        {item.key}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-theme-accent">
                  <Smartphone className="w-4 h-4" />
                  <span>{isAr ? 'التحكم عبر الجوال والأجهزة اللمسية' : 'Mobile & Touch Controls'}</span>
                </h3>
                <div className="p-4 rounded-xl bg-theme-card border border-theme-border space-y-2 text-xs text-theme-secondary">
                  <div>• {isAr ? 'عصا التحكم اليسرى: تحريك الشخصية بسلاسة في كل الاتجاهات.' : 'Left Virtual Joystick: Move your character smoothly in all directions.'}</div>
                  <div>• {isAr ? 'السحب في الجانب الأيمن: تدوير زاوية الكاميرا.' : 'Right-Side Drag: Rotate camera orientation.'}</div>
                  <div>• {isAr ? 'زر القفز: القفز فوق العوائق.' : 'Jump Button: Jump over obstacles.'}</div>
                  <div>• {isAr ? 'زر التفاعل (USE): الدخول للبوابات أو فتح الصناديق والمحطات.' : 'USE Button: Enter portals, open chests, or activate stations.'}</div>
                </div>
              </div>
            </>
          )}

          {activeSection === 'world' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-theme-card border border-theme-border space-y-1.5">
                <h4 className="text-sm font-bold text-theme-main">
                  {isAr ? '🏛️ الساحة المركزية (Central Hub)' : '🏛️ Central Hub Plaza'}
                </h4>
                <p className="text-xs text-theme-secondary leading-relaxed">
                  {isAr
                    ? 'نقطة الانطلاق الرئيسية. اتبع المسارات المضيئة على الأرض أو البوصلة العلوية للوصول إلى بوابتي التعلّم.'
                    : 'Your starting plaza. Follow the glowing ground guide paths or the top compass to reach the two learning portals.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-emerald-950/35 border border-emerald-500/40 space-y-1.5">
                <h4 className="text-sm font-bold text-emerald-300">
                  {isAr ? '🌿 منطقة تجربة المستخدم (UX) — شمالاً' : '🌿 UX Natural City — North'}
                </h4>
                <p className="text-xs text-emerald-100/90 leading-relaxed">
                  {isAr
                    ? 'مدينة طبيعية خضراء تضم 6 مراحل تعليمية في أبحاث المستخدم، التعاطف، هندسة المعلومات، واختبارات قابلية الاستخدام.'
                    : 'A natural green city featuring 6 learning stages covering User Research, Empathy, Information Architecture, and Usability Testing.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-cyan-950/35 border border-cyan-500/40 space-y-1.5">
                <h4 className="text-sm font-bold text-cyan-300">
                  {isAr ? '🌆 منطقة واجهة المستخدم (UI) — جنوباً' : '🌆 UI Tech Metropolis — South'}
                </h4>
                <p className="text-xs text-cyan-100/90 leading-relaxed">
                  {isAr
                    ? 'مدينة تقنية مستقبلية تضم 6 مراحل متخصصة في التصميم البصري، نظرية الألوان، الخطوط، التصميم الذري، وأنظمة التصميم.'
                    : 'A futuristic tech metropolis featuring 6 stages covering Visual Hierarchy, Color Theory, Typography, Atomic Design, and Design Systems.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-theme-card border border-theme-border space-y-1.5">
                <h4 className="text-sm font-bold text-theme-main">
                  {isAr ? '🗺️ الانتقال السريع عبر الخريطة' : '🗺️ Fast-Travel via World Map'}
                </h4>
                <p className="text-xs text-theme-secondary leading-relaxed">
                  {isAr
                    ? 'يمكنك فتح خريطة العالم من الشريط العلوي والانتقال الفوري إلى أي منطقة أو بوابة بنقرة واحدة.'
                    : 'Open the World Map from the top HUD bar to fast-travel instantly to any region or portal.'}
                </p>
              </div>
            </div>
          )}

          {activeSection === 'learning' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-theme-card border border-theme-border space-y-1.5">
                <h4 className="text-sm font-bold text-theme-main flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-theme-accent" />
                  <span>{isAr ? 'نظام المراحل والاجتياز (70%)' : 'Stage Progression & 70% Threshold'}</span>
                </h4>
                <p className="text-xs text-theme-secondary leading-relaxed">
                  {isAr
                    ? 'تتطلب كل مرحلة دراسة الدرس التفاعلي ثم اجتياز التقييم بنسبة 70% فأكثر لفتح المرحلة التالية وكسب العملات والجواهر.'
                    : 'Each stage pairs an interactive lesson with a 20-question assessment. Score 70% or higher to unlock the next stage and earn Coins & Gems.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-theme-card border border-theme-border space-y-1.5">
                <h4 className="text-sm font-bold text-theme-main">
                  {isAr ? '🏆 نقاط الترتيب الدائمة (لا تنقص أبداً)' : '🏆 Monotonic Ranking Points'}
                </h4>
                <p className="text-xs text-theme-secondary leading-relaxed">
                  {isAr
                    ? 'إنفاق العملات أو الجواهر في المتجر لشراء الملابس أو أداة حذف إجابتين (50/50) لا يخصم إطلاقاً من نقاط ترتيبك في لوحة المتصدرين.'
                    : 'Spending Coins or Gems in the Shop for outfits or 50/50 quiz probes never reduces your leaderboard ranking points.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-theme-card border border-theme-border space-y-1.5">
                <h4 className="text-sm font-bold text-theme-main">
                  {isAr ? '🎓 الاختبارات الشاملة والشهادة النهائية' : '🎓 Comprehensive & Master Exams'}
                </h4>
                <p className="text-xs text-theme-secondary leading-relaxed">
                  {isAr
                    ? 'بعد إكمال مسار UX ومسار UI واجتياز اختباريهما الشاملين، يُفتح لك الاختبار النهائي الشامل للحصول على شهادة الإتقان.'
                    : 'After completing both UX and UI paths and passing their comprehensive exams, you unlock the Final Master Certification Exam.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-theme-border bg-theme-card flex justify-end">
          <button
            type="button"
            onClick={() => {
              audioManager.playUiClick();
              onClose();
            }}
            className="px-6 py-2 rounded-xl theme-accent-btn text-xs font-bold shadow"
          >
            {isAr ? 'فهمت، لننطلق!' : 'Got it, Let’s Go!'}
          </button>
        </div>
      </div>
    </div>
  );
};
