import React, { useState } from 'react';

interface InteractiveDemonstratorProps {
  demoId: string;
  language: 'ar' | 'en';
}

export const InteractiveDemonstrator: React.FC<InteractiveDemonstratorProps> = ({ demoId, language }) => {
  const isArabic = language === 'ar';

  // Demo 1: Empathy Map Explorer
  const [selectedQuadrant, setSelectedQuadrant] = useState<'says' | 'thinks' | 'does' | 'feels'>('says');

  // Demo 2: Usability Heuristics & Contrast Simulator
  const [contrastRatio, setContrastRatio] = useState<'low' | 'high'>('low');
  const [systemFeedback, setSystemFeedback] = useState<'none' | 'active'>('none');

  // Demo 3: Visual Hierarchy & Scanning Simulator
  const [hierarchyMode, setHierarchyMode] = useState<'bad' | 'good'>('bad');

  // Demo 4: 60-30-10 Color System Simulator
  const [colorRuleActive, setColorRuleActive] = useState(false);

  // Demo 5: Clickable vs Unclickable Button Affordance
  const [buttonState, setButtonState] = useState<'flat' | 'elevated'>('flat');
  const [clickCount, setClickCount] = useState(0);

  return (
    <div className="rounded-xl border border-theme-border bg-slate-950/70 p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-theme-border pb-2">
        <span className="text-xs font-bold uppercase tracking-wider text-theme-accent">
          {isArabic ? '🔬 مختبر التفاعل والتجربة العملية' : '🔬 Interactive Learning Lab'}
        </span>
        <span className="text-[10px] text-slate-400">
          {isArabic ? 'جرّب بنفسك وشاهد الفرق في تجربة المستخدم' : 'Experiment and see how UX decisions change user behavior'}
        </span>
      </div>

      {/* DEMO A: Empathy Map Explorer */}
      {demoId === 'demo_empathy_map' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-300">
            {isArabic
              ? 'خريطة التعاطف تقسم تجربة المستخدم إلى 4 أركان لفهم مشاعره الحقيقية بدلاً من الافتراضات الشخصية. انقر على كل ركن لاستكشاف أفكار المستخدمين:'
              : 'An Empathy Map splits user experience into 4 quadrants to uncover real human truth over assumptions. Click each quadrant:'}
          </p>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => setSelectedQuadrant('says')}
              className={`p-3 rounded-lg border text-start transition-all ${
                selectedQuadrant === 'says'
                  ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200 ring-2 ring-emerald-500/30'
                  : 'bg-slate-900/60 border-slate-700 text-slate-300'
              }`}
            >
              <div className="font-bold mb-1">🗣️ {isArabic ? 'ماذا يقول؟ (Says)' : 'Says'}</div>
              <p className="text-[11px] opacity-80">
                {isArabic ? '"أريد تقديم الشكوى في أقل من دقيقة دون ملء استمارات طويلة"' : '"I just want to submit an issue in under a minute."'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedQuadrant('thinks')}
              className={`p-3 rounded-lg border text-start transition-all ${
                selectedQuadrant === 'thinks'
                  ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200 ring-2 ring-emerald-500/30'
                  : 'bg-slate-900/60 border-slate-700 text-slate-300'
              }`}
            >
              <div className="font-bold mb-1">🧠 {isArabic ? 'ماذا يفكر؟ (Thinks)' : 'Thinks'}</div>
              <p className="text-[11px] opacity-80">
                {isArabic ? '"هل البلدية ستستجيب لرسالتي أم أن الموقع مجرد واجهة وهمية؟"' : '"Does anyone even read these requests or is it ignored?"'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedQuadrant('does')}
              className={`p-3 rounded-lg border text-start transition-all ${
                selectedQuadrant === 'does'
                  ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200 ring-2 ring-emerald-500/30'
                  : 'bg-slate-900/60 border-slate-700 text-slate-300'
              }`}
            >
              <div className="font-bold mb-1">🏃 {isArabic ? 'ماذا يفعل؟ (Does)' : 'Does'}</div>
              <p className="text-[11px] opacity-80">
                {isArabic ? 'يلتقط صورة للحديقة ويحاول رفعها لكن الزر لا يستجيب فيغادر التطبيق' : 'Takes a phone photo and tries to upload, but drops off when it freezes.'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedQuadrant('feels')}
              className={`p-3 rounded-lg border text-start transition-all ${
                selectedQuadrant === 'feels'
                  ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200 ring-2 ring-emerald-500/30'
                  : 'bg-slate-900/60 border-slate-700 text-slate-300'
              }`}
            >
              <div className="font-bold mb-1">❤️ {isArabic ? 'بماذا يشعر؟ (Feels)' : 'Feels'}</div>
              <p className="text-[11px] opacity-80">
                {isArabic ? 'بالإحباط وضياع الوقت لعدم وجود تأكيد أو متابعة بعد الإرسال' : 'Frustrated, uncertain, and unvalued when there is no confirmation.'}
              </p>
            </button>
          </div>
        </div>
      )}

      {/* DEMO B: Visual Hierarchy Simulator */}
      {demoId === 'demo_visual_hierarchy' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setHierarchyMode('bad')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                hierarchyMode === 'bad' ? 'bg-rose-950/70 border-rose-500 text-rose-200' : 'bg-slate-900 text-slate-400'
              }`}
            >
              {isArabic ? '❌ تصميم بدون تسلسل هرمي (سيء)' : '❌ No Hierarchy (Bad)'}
            </button>
            <button
              type="button"
              onClick={() => setHierarchyMode('good')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                hierarchyMode === 'good' ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200' : 'bg-slate-900 text-slate-400'
              }`}
            >
              {isArabic ? '✅ تصميم بتسلسل هرمي ونمط مسح F (ممتاز)' : '✅ Proper F-Pattern Hierarchy (Good)'}
            </button>
          </div>

          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/90 text-xs">
            {hierarchyMode === 'bad' ? (
              <div className="space-y-2 text-slate-400 text-center">
                <div className="text-xs">تنبيه طوارئ: انقطاع التيار الكهربائي في القطاع الثاني غداً</div>
                <div className="text-xs">يرجى من جميع السكان اتخاذ الاحتياطات وشحن الأجهزة</div>
                <div className="text-xs underline cursor-pointer">انقر هنا لعرض خريطة المناطق</div>
                <div className="text-xs">رقم الدعم الفني: 99881122 للتواصل طوال اليوم</div>
                <p className="text-[10px] text-rose-300 font-semibold pt-1">
                  {isArabic ? '⚠️ المشكلة: جميع العناصر متساوية في الحجم واللون مما يشتت القارئ ويجعله يفوت رسالة الطوارئ!' : '⚠️ Problem: Everything looks identical, causing cognitive overload and missed warnings.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-start">
                <div className="inline-block px-2 py-0.5 rounded bg-rose-600 text-white font-extrabold text-[10px] uppercase">
                  {isArabic ? '🚨 تنبيه عاجل' : '🚨 Urgent Alert'}
                </div>
                <h4 className="text-sm font-extrabold text-white">
                  {isArabic ? 'انقطاع مجدول للتيار الكهربائي في القطاع الثاني' : 'Scheduled Power Maintenance in Sector 2'}
                </h4>
                <p className="text-xs text-slate-300">
                  {isArabic ? 'غداً من الساعة 10:00 صباحاً حتى 2:00 ظهراً لأعمال الصيانة الوقائية.' : 'Tomorrow from 10:00 AM to 2:00 PM for preventive maintenance.'}
                </p>
                <div className="pt-1">
                  <button type="button" className="px-3 py-1.5 rounded-lg bg-theme-accent text-white font-bold text-xs shadow">
                    {isArabic ? 'عرض خريطة الأحياء المتأثرة' : 'View Affected Sector Map'}
                  </button>
                </div>
                <p className="text-[10px] text-emerald-300 font-semibold pt-1">
                  {isArabic ? '🎯 النتيجة: العين تقرأ الشارة الحمراء أولاً ثم العنوان الكبير وتتجه مباشرة إلى زر الإجراء الواضح.' : '🎯 Result: Eye scans the red tag first, the bold title second, and acts on the clear CTA.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* DEMO C: Color Ratio & Contrast */}
      {(demoId === 'demo_color_system' || demoId === 'demo_heuristics') && (
        <div className="space-y-3">
          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => setContrastRatio((prev) => (prev === 'low' ? 'high' : 'low'))}
              className={`px-3 py-1.5 rounded-lg font-bold border transition-colors ${
                contrastRatio === 'high' ? 'bg-emerald-950 border-emerald-400 text-emerald-200' : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
            >
              {isArabic ? `التباين البصري: ${contrastRatio === 'high' ? 'عالي (4.5:1 WCAG)' : 'منخفض (غير مطابق)'}` : `Contrast: ${contrastRatio}`}
            </button>

            <button
              type="button"
              onClick={() => setSystemFeedback((prev) => (prev === 'active' ? 'none' : 'active'))}
              className={`px-3 py-1.5 rounded-lg font-bold border transition-colors ${
                systemFeedback === 'active' ? 'bg-cyan-950 border-cyan-400 text-cyan-200' : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
            >
              {isArabic ? `حالة النظام: ${systemFeedback === 'active' ? 'رد فعل فوري' : 'بدون استجابة'}` : `Feedback: ${systemFeedback}`}
            </button>
          </div>

          <div
            className={`p-4 rounded-xl border transition-all ${
              contrastRatio === 'high'
                ? 'bg-slate-900 border-white/30 text-white'
                : 'bg-slate-950 border-slate-900 text-slate-700'
            }`}
          >
            <p className="font-mono text-xs">
              {isArabic ? 'هذا النص يحاكي سهولة القراءة لذوي ضعف الرؤية وكبار السن.' : 'This simulates readable contrast for users with vision loss.'}
            </p>
            {systemFeedback === 'active' && (
              <div className="mt-2 text-[11px] text-emerald-400 flex items-center gap-1">
                <span>✓ تم الحفظ تلقائياً في السحابة في 10:24 ص</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Default fallback for other stages */}
      {!['demo_empathy_map', 'demo_visual_hierarchy', 'demo_color_system', 'demo_heuristics'].includes(demoId) && (
        <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
          <p>
            {isArabic
              ? '💡 نصيحة تصميمية عملية: المصمم المحترف لا يفترض أبداً ما يريده المستخدم، بل يختبر النماذج الأولية مع مستخدمين حقيقيين من الفئة العمرية المستهدفة.'
              : '💡 Design Practice Tip: Professional designers never assume user behavior—they build prototypes and test with real representative users.'}
          </p>
        </div>
      )}
    </div>
  );
};
