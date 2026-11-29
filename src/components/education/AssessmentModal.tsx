import React, { useState, useEffect } from 'react';
import { StageMission, Question } from '../../types/education';
import { QuestionBankManager } from '../../education/questions/questionBank';
import { useEduStore } from '../../stores/useEduStore';
import { useEconomyStore } from '../../stores/useEconomyStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { getTranslation } from '../../i18n';
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Trophy,
  Lightbulb,
  Brain,
  X
} from 'lucide-react';
import { audioManager } from '../../engine/AudioManager';
import confetti from 'canvas-confetti';

// ============================================================
// Pedagogical Misconception Diagnostic Map
// Maps objectiveId → specific bilingual misconception guidance
// ============================================================
type MisconceptionEntry = { en: string; ar: string };
const MISCONCEPTION_MAP: Record<string, MisconceptionEntry> = {
  UX_OBJ_DIFFERENCE: {
    en: 'UX and UI are complementary disciplines — UX architects the experience journey while UI crafts the visual surface. Confusing them leads to products that look good but are impossible to use.',
    ar: 'تجربة المستخدم (UX) وواجهة المستخدم (UI) مجالان متكاملان — الأول يهندس رحلة الاستخدام والثاني يصمم المظهر البصري. الخلط بينهما يفضي لمنتجات جميلة المظهر لكن عسيرة الاستخدام.',
  },
  UX_OBJ_PERSONA: {
    en: 'Personas must be built from qualitative research data — interviews, observations, surveys — NOT from executive assumptions or demographic stereotypes.',
    ar: 'يجب بناء شخصيات المستخدمين من بيانات بحث حقيقية — مقابلات وملاحظات ميدانية — وليس من افتراضات الإدارة أو الصور النمطية.',
  },
  UX_OBJ_5WHYS: {
    en: 'The 5 Whys technique requires iterative "Why" questions to reach the root cause, not the surface symptom. Each answer should expose a deeper layer of the problem.',
    ar: 'تقنية الأسئلة الخمسة تتطلب التكرار المتسلسل لسؤال "لماذا" للوصول للجذر الحقيقي، لا الأعراض السطحية. كل إجابة تكشف طبقة أعمق من المشكلة.',
  },
  UX_OBJ_EMPATHY: {
    en: '"You Are Not The User" is the bedrock of UX design. Designers have expert knowledge of their own interface while real users approach it completely fresh — their confusion is data, not failure.',
    ar: '"أنت لست المستخدم" هي القاعدة الذهبية لتجربة المستخدم. المصمم ملمّ بنظامه، بينما يأتي المستخدم الحقيقي بعقل صافٍ — ارتباكه معلومة قيمة وليس فشلاً.',
  },
  UX_OBJ_EMPATHY_MAP: {
    en: 'An Empathy Map captures both visible behaviors (Says, Does) and internal states (Thinks, Feels) — combining these dimensions gives a full 360° human portrait.',
    ar: 'خريطة التعاطف تجمع بين السلوكيات الظاهرة (ما يقوله وما يفعله) والحالات الداخلية (ما يفكر فيه وما يشعر به) لرسم صورة إنسانية شاملة ثلاثية الأبعاد.',
  },
  UX_OBJ_QUAL_VS_QUANT: {
    en: 'Qualitative research answers "WHY" through narrative depth (interviews, observations). Quantitative answers "WHAT" through statistical scale (analytics, surveys). Both are essential and complementary.',
    ar: 'الأبحاث النوعية تجيب على "لماذا" من خلال العمق الإنساني (مقابلات، ملاحظات)، والكمية تجيب على "ماذا" من خلال النطاق الإحصائي. كلاهما ضروري ومتكامل.',
  },
  UX_OBJ_HEURISTIC_STATUS: {
    en: 'Visibility of System Status (Heuristic #1) states the system must always keep users informed about what is happening through timely, appropriate feedback — silence creates anxiety.',
    ar: 'مبدأ وضوح حالة النظام (الأول عند نيلسن): يجب إبقاء المستخدم على علم دائم بما يحدث من خلال تغذية راجعة فورية ومناسبة — الصمت يولد القلق.',
  },
  UX_OBJ_HEURISTIC_EXIT: {
    en: 'User Control & Freedom (Heuristic #3): Always provide clearly marked "Emergency Exits" — Undo, Cancel, Back — so users can reverse accidental actions without punishment or frustration.',
    ar: 'تحكم وحرية المستخدم (الثالث عند نيلسن): وفر دائماً "مخرج طوارئ" واضح — تراجع، إلغاء، رجوع — حتى يتمكن المستخدم من تصحيح أخطائه العفوية بلا عقاب.',
  },
  UX_OBJ_WCAG_CONTRAST: {
    en: 'WCAG 2.1 Level AA requires a contrast ratio of at least 4.5:1 for normal text. Failing this means up to 300 million people with visual impairments may be unable to read your interface.',
    ar: 'تشترط معايير WCAG 2.1 بمستوى AA نسبة تباين 4.5:1 على الأقل للنصوص العادية. تجاهل ذلك يعني إقصاء ما يصل إلى 300 مليون شخص من ذوي الإعاقات البصرية.',
  },
  UX_OBJ_COLORBLIND: {
    en: 'WCAG Guideline 1.4.1: Color must NEVER be the sole visual means of conveying information. Always pair color with a secondary icon, label, or text indicator for full accessibility.',
    ar: 'إرشاد WCAG 1.4.1: لا يجب أن يكون اللون هو الوسيلة الوحيدة لنقل المعلومات مطلقاً. اقرنه دائماً بأيقونة أو نص ثانوي لضمان الشمولية.',
  },
  UX_OBJ_ERROR_PREVENTION: {
    en: 'Nielsen\'s Heuristic #5 prioritizes designing away errors before they occur (constraints, confirmations, smart defaults) over crafting beautiful error messages after the fact.',
    ar: 'مبدأ نيلسن الخامس يقدّم منع الخطأ قبل وقوعه (قيود، تأكيدات، قيم افتراضية ذكية) على صياغة رسائل خطأ جميلة بعد حدوثه.',
  },
  UX_OBJ_KEYBOARD_NAV: {
    en: 'WCAG 2.4.7 (Focus Visible) requires a visible keyboard focus indicator so that the approximately 7% of users who rely on keyboard navigation always know where they are on the page.',
    ar: 'معيار WCAG 2.4.7 يشترط إطار تركيز مرئياً لمستخدمي لوحة المفاتيح — قرابة 7% من مستخدمي الويب يعتمدون على التنقل بالمفاتيح.',
  },
  UX_OBJ_MENTAL_MODEL: {
    en: 'Mental models are the user\'s internal cognitive map of how a system works. When your interface matches the user\'s mental model, navigation feels invisible and intuitive.',
    ar: 'النموذج الذهني هو الخريطة الإدراكية الداخلية للمستخدم حول كيفية عمل النظام. حين يتطابق تصميمك مع هذا النموذج، يصبح التنقل شفافاً وبديهياً تماماً.',
  },
  UX_OBJ_HICKS_LAW: {
    en: 'Hick\'s Law: T = b × log₂(n+1). Decision time grows logarithmically with the number of choices. Simplify menus, chunk forms, and use progressive disclosure to reduce cognitive burden.',
    ar: 'قانون هيك: T = b × log₂(n+1). زمن القرار يتضاعف لوغاريثمياً مع زيادة الخيارات. بسّط القوائم وجزّئ النماذج وطبّق التكشف التدريجي.',
  },
  UX_OBJ_JOURNEY_MAP: {
    en: 'User Journey Maps document the emotional highs and lows across all touchpoints — from first awareness to loyalty. They reveal hidden friction that analytics alone cannot capture.',
    ar: 'خرائط رحلة المستخدم توثق المد والجزر العاطفي عبر كل نقاط التواصل — من الوعي الأول حتى الولاء. تكشف احتكاكاً خفياً تعجز الإحصاءات وحدها عن رصده.',
  },
  UX_OBJ_FITTS_LAW: {
    en: 'Fitts\'s Law: MT = a + b×log₂(D/W+1). Larger targets placed closer to the starting cursor position dramatically reduce interaction time — this is why desktop toolbars hug screen edges.',
    ar: 'قانون فيتس: MT = a + b×log₂(D/W+1). الأهداف الأكبر والأقرب تقلص زمن التفاعل بشكل درامي — لذا تلتصق أشرطة الأدوات بحواف الشاشة.',
  },
  UX_OBJ_MILLERS_LAW: {
    en: 'Miller\'s Law: humans hold roughly 7±2 chunks in working memory at once. Use "chunking" (grouping related digits, options, or steps) to stay inside this cognitive window.',
    ar: 'قانون ميلر: يحتفظ الإنسان بنحو 7±2 وحدة في الذاكرة العاملة. استخدم "التجميع" (أرقام، خيارات، خطوات) للبقاء داخل هذه النافذة الإدراكية.',
  },
  UX_OBJ_COGNITIVE_LOAD: {
    en: 'Extraneous cognitive load is wasted mental effort caused by poor interface design — it burns attention that should go toward learning the task itself, not fighting the UI.',
    ar: 'العبء الإدراكي الزائد هو جهد ذهني مهدر بسبب سوء التصميم — يستهلك انتباهاً كان يجب أن يذهب لتعلم المهمة نفسها، لا لمحاربة الواجهة.',
  },
  UX_OBJ_CARD_SORTING: {
    en: 'Open Card Sorting gives users blank label cards to name their own categories — invaluable for discovering natural user taxonomies before any IA is designed.',
    ar: 'التصنيف المفتوح يمنح المستخدمين بطاقات فارغة ليبتكروا أسماء فئاتهم بأنفسهم — ثمين لاكتشاف التصنيفات الطبيعية قبل بناء أي هندسة معلومات.',
  },
  UX_OBJ_BREADCRUMBS: {
    en: 'Breadcrumbs provide persistent spatial orientation within deep hierarchies, reducing the "lost in a website" feeling that drives users to hit the back button or abandon.',
    ar: 'مسارات التتبع توفر توجهاً مكانياً مستداماً في الهياكل العميقة، مما يقلل شعور "الضياع داخل الموقع" الذي يدفع المستخدمين للضغط على زر الرجوع أو المغادرة.',
  },
  UX_OBJ_INFORMATION_SCENT: {
    en: 'Information Scent measures how well a link or label promises the destination. High scent → user clicks confidently; low scent → user hesitates or backtracks.',
    ar: 'رائحة المعلومات تقيس مدى دقة وعد الرابط أو التسمية بمحتواه. رائحة قوية = نقر بثقة؛ رائحة ضعيفة = تردد وارتداد.',
  },
  UX_OBJ_TAXONOMY_DEPTH: {
    en: 'Research shows users prefer broad-shallow hierarchies (few levels, many items per level) over narrow-deep ones (many levels, few items) which cause excessive drilling.',
    ar: 'تثبت الأبحاث أن المستخدمين يفضلون الهياكل العريضة الضحلة (مستويات قليلة، خيارات وفيرة في كل مستوى) على الضيقة العميقة التي تستلزم حفراً مفرطاً.',
  },
  UX_OBJ_FACETED_SEARCH: {
    en: 'Faceted navigation lets users refine results across independent dimensions simultaneously — price, brand, rating, size — dramatically reducing search time in large catalogs.',
    ar: 'التنقل متعدد الأوجه يتيح تضييق النتائج عبر أبعاد مستقلة في آن واحد — السعر والتقييم والمقاس — مما يقلص وقت البحث بشكل درامي في الكتالوجات الضخمة.',
  },
  UX_OBJ_NAVIGATION_TYPES: {
    en: 'Global navigation anchors user orientation across the entire site. Contextual navigation deepens exploration within a specific topic. Both must work in harmony.',
    ar: 'التنقل العام يثبت توجه المستخدم عبر الموقع بأكمله. التنقل السياقي يعمق الاستكشاف داخل موضوع محدد. كلاهما يجب أن يعمل بتناغم.',
  },
  UX_OBJ_LOFI_VS_HIFI: {
    en: 'Lo-Fi wireframes intentionally strip away color, imagery, and polish so stakeholders focus on structure and task flow — not typography or button color debates that waste early-stage time.',
    ar: 'المخططات الهيكلية منخفضة الدقة تجرد المظهر عمداً لتوجيه النقاشات نحو الهيكل وسير المهام — لا نقاشات الألوان والخطوط المُهدِرة للوقت في المراحل المبكرة.',
  },
  UX_OBJ_THINK_ALOUD: {
    en: 'The Think-Aloud Protocol\'s golden rule: never teach or lead participants. Neutral probing questions ("What would you expect?") reveal real mental models without contaminating them.',
    ar: 'القاعدة الذهبية لبروتوكول التفكير بصوت عالٍ: لا توجّه ولا تعلّم المشارك أبداً. الأسئلة المحايدة ("ماذا تتوقع؟") تكشف النماذج الذهنية الحقيقية دون تلويثها.',
  },
  UX_OBJ_SUCCESS_RATE: {
    en: 'Unassisted Task Success Rate = (Users who completed without help ÷ Total users) × 100. Assisted completions and failures are scored separately — do not count them as successes.',
    ar: 'معدل نجاح المهمة المستقل = (من أكملوا بدون مساعدة ÷ إجمالي المستخدمين) × 100. الإكمال بمساعدة والفشل يُسجلان منفصلَين — لا يُحسبان نجاحاً.',
  },
  UX_OBJ_TEST_SAMPLE_SIZE: {
    en: 'The Nielsen/Landauer curve N(1-(1-L)^n) proves that 5 users catch ~85% of usability problems. Running 3 iterative rounds of 5 users is far more effective than one round of 15.',
    ar: 'منحنى نيلسن/لانداور يثبت أن 5 مستخدمين يكشفون ~85% من مشكلات الاستخدام. ثلاث جولات متكررة بـ5 مستخدمين أكثر فعالية بكثير من جولة واحدة بـ15 مستخدماً.',
  },
  UX_OBJ_AB_VS_QUAL: {
    en: 'A/B testing tells you WHICH version won statistically. Usability testing tells you WHY users struggle. Early-stage products need the why before they have enough traffic for A/B tests.',
    ar: 'اختبار A/B يخبرك أيّ نسخة فازت إحصائياً. اختبار قابلية الاستخدام يخبرك لماذا يعاني المستخدمون. المنتجات المبكرة تحتاج الـ"لماذا" قبل امتلاكها حركة مرور كافية.',
  },
  UX_OBJ_SUS_SCORE: {
    en: 'SUS (0-100) is the gold standard quick usability questionnaire. 68 = industry average (C). Scores 80+ = Good/Excellent. Scores below 51 = Fail (users will likely churn).',
    ar: 'SUS (0-100) هو الاستبيان المعياري السريع لقياس الاستخدام. 68 = المتوسط الصناعي (جيد). 80+ = ممتاز. أقل من 51 = فشل (المستخدمون سيتركون المنتج).',
  },
  UX_OBJ_DOUBLE_DIAMOND: {
    en: 'The Double Diamond alternates divergent thinking (expand possibilities) with convergent thinking (narrow to best solution) — first to find the right problem, then to find the right solution.',
    ar: 'الماسة المزدوجة تتبادل التفكير التباعدي (توسيع الاحتمالات) والتقاربي (تضييق نحو الأفضل) — الأول لإيجاد المشكلة الصحيحة، والثاني لإيجاد الحل الصحيح.',
  },
  UX_OBJ_DESIGN_SYSTEMS: {
    en: 'Design tokens decouple design decisions from implementation — changing a color token updates the entire product across all platforms instantly, reducing inconsistency to zero.',
    ar: 'رموز التصميم تفصل القرارات التصميمية عن التنفيذ — تغيير رمز لون يحدث المنتج بأكمله عبر جميع المنصات فورياً، مختزلاً التناقضات إلى الصفر.',
  },
  UX_OBJ_DARK_PATTERNS: {
    en: 'The Roach Motel dark pattern (easy in, hard out) deliberately weaponizes friction. Ethical UX mandates that cancel/unsubscribe must be as effortless as sign-up.',
    ar: 'نمط فندق الصراصير يوظف الاحتكاك سلاحاً متعمداً. تجربة المستخدم الأخلاقية تحتم أن يكون الإلغاء بنفس سهولة الاشتراك.',
  },
  UX_OBJ_PERCEIVED_PERFORMANCE: {
    en: 'Skeleton screens create an illusion of faster loading by showing the UI structure immediately. This reduces perceived wait time by up to 20% compared to a spinner showing nothing.',
    ar: 'الشاشات الهيكلية تخلق وهم سرعة التحميل بعرض هيكل الواجهة فوراً، مما يقلص الوقت المُدرَك بنسبة تصل لـ20% مقارنة بدوائر التحميل التي لا تعطي شيئاً.',
  },
  UX_OBJ_TOUCH_TARGETS: {
    en: 'Human fingertips are approximately 7-9mm wide. Mobile touch targets must be at least 44×44pt (iOS) or 48×48dp (Android) to prevent mistaps and reduce interaction errors.',
    ar: 'بصمة الإصبع البشري حوالي 7-9 ملم. أهداف اللمس يجب ألا تقل عن 44×44 نقطة (iOS) أو 48×48 بكسل (أندرويد) لتفادي النقرات الخاطئة.',
  },
  UX_OBJ_UX_DEBT: {
    en: 'UX Debt accumulates when teams skip user research, patch instead of redesign, and ship without testing. The cost compounds over time — eventually causing user churn and product failure.',
    ar: 'دين تجربة المستخدم يتراكم حين تتجاوز الفرق أبحاث المستخدمين وترقع بدل أن تعيد التصميم وتطلق دون اختبار. التكلفة تتضاعف مع الوقت محدثةً هروب المستخدمين وفشل المنتج.',
  },
};

function getMisconceptionHint(objectiveId: string, lang: 'ar' | 'en'): string {
  const entry = MISCONCEPTION_MAP[objectiveId];
  if (!entry) {
    return lang === 'ar'
      ? 'راجع مفاهيم هذا المحور في درس المرحلة وتأكد من فهم الفارق الجوهري بين الخيارات.'
      : 'Review this objective\'s core concept in the stage lesson and focus on the key distinction between options.';
  }
  return lang === 'ar' ? entry.ar : entry.en;
}

interface AssessmentModalProps {
  stage: StageMission | null;
  isOpen: boolean;
  onClose: () => void;
  onReviewLesson: (stage: StageMission) => void;
}

export const AssessmentModal: React.FC<AssessmentModalProps> = ({
  stage,
  isOpen,
  onClose,
  onReviewLesson,
}) => {
  const { recordStageAssessmentResult } = useEduStore();
  const { purchasedAssistanceCount, usePurchasedAssistance, claimStageReward } = useEconomyStore();
  const { language, voiceGender, setVoiceGender } = useSettingsStore();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [weakObjectives, setWeakObjectives] = useState<string[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    if (isOpen && stage) {
      const qs = QuestionBankManager.getStageAssessmentQuestions(stage.path, stage.stageNumber, 20);
      setQuestions(qs);
      setCurrentIndex(0);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
      setShowHint(false);
      setEliminatedIndices([]);
      setCorrectCount(0);
      setWeakObjectives([]);
      setIsFinished(false);
    }
  }, [isOpen, stage]);

  if (!isOpen || !stage || questions.length === 0) return null;

  const t = (key: string, params?: Record<string, string | number>) => getTranslation(language, key, params);

  const currentQ = questions[currentIndex];
  const prompt = language === 'ar' ? currentQ.promptAr : currentQ.promptEn;
  const options = language === 'ar' ? currentQ.optionsAr : currentQ.optionsEn;
  const explanation = language === 'ar' ? currentQ.explanationAr : currentQ.explanationEn;
  const hint = language === 'ar' ? currentQ.hintAr : currentQ.hintEn;

  const handleSelectOption = (idx: number) => {
    if (isAnswerSubmitted) return;
    audioManager.playUiClick();
    setSelectedOption(idx);
  };

  const handleUse5050 = () => {
    if (isAnswerSubmitted || eliminatedIndices.length > 0) return;
    const canUse = usePurchasedAssistance();
    if (!canUse) return;

    const incorrect = options
      .map((_: string, i: number) => i)
      .filter((i: number) => i !== currentQ.correctAnswer);
    const toEliminate = incorrect.slice(0, 2);
    setEliminatedIndices(toEliminate);
    audioManager.playGem();
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswerSubmitted) return;
    setIsAnswerSubmitted(true);

    const isCorrect = selectedOption === currentQ.correctAnswer;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      audioManager.playCorrectAnswer();
    } else {
      audioManager.playIncorrectAnswer();
      if (!weakObjectives.includes(currentQ.objectiveId)) {
        setWeakObjectives((w) => [...w, currentQ.objectiveId]);
      }
    }
  };

  const handleNextQuestion = () => {
    audioManager.playUiClick();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
      setShowHint(false);
      setEliminatedIndices([]);
    } else {
      completeAssessment();
    }
  };

  const completeAssessment = () => {
    setIsFinished(true);
    const finalScore = Math.round((correctCount / questions.length) * 100);
    const passed = recordStageAssessmentResult(stage.path, stage.stageNumber, finalScore, weakObjectives);

    if (passed) {
      audioManager.playExamPassed();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
      claimStageReward(
        stage.stageId,
        stage.rewardCoins,
        stage.rewardGems,
        stage.rewardKeys,
        finalScore * 2
      );
    } else {
      audioManager.playExamFailed();
    }
  };

  const finalPercentage = Math.round((correctCount / questions.length) * 100);
  const passedThreshold = finalPercentage >= 70;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-2xl max-h-[92vh] p-6 rounded-2xl hud-panel hud-glow border border-sky-500/40 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
              {stage.path.toUpperCase()} • {t('stages.stage')} {stage.stageNumber}
            </span>
            <h3 className="text-base font-bold text-white">{t('assessment.title')}</h3>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const next = voiceGender === 'male' ? 'female' : 'male';
                setVoiceGender(next);
                audioManager.playUiClick();
              }}
              className="px-2.5 py-1 rounded-xl bg-theme-card border border-theme-border text-[11px] font-bold text-theme-accent hover:bg-theme-card-hover transition-colors"
              title={language === 'ar' ? 'تبديل صوت التشجيع (رجل / أنثى)' : 'Toggle Voice (Male / Female)'}
            >
              {voiceGender === 'male'
                ? (language === 'ar' ? '👨 صوت رجل' : '👨 Male')
                : (language === 'ar' ? '👩 صوت أنثى' : '👩 Female')}
            </button>
            <div className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-cyan-300">
              {currentIndex + 1} / {questions.length}
            </div>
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
          {!isFinished ? (
            <>
              {/* Question Card */}
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-mono text-slate-400">
                    {t('assessment.question')} {currentIndex + 1} {t('assessment.of')} {questions.length}
                  </span>
                  <div className="flex items-center gap-2">
                    {purchasedAssistanceCount > 0 && eliminatedIndices.length === 0 && !isAnswerSubmitted && (
                      <button
                        onClick={handleUse5050}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-950/60 text-purple-300 border border-purple-500/50 text-xs font-bold hover:bg-purple-900/60"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                        <span>50/50 ({purchasedAssistanceCount})</span>
                      </button>
                    )}

                    {!showHint && !isAnswerSubmitted && (
                      <button
                        onClick={() => {
                          audioManager.playUiClick();
                          setShowHint(true);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-950/60 text-amber-300 border border-amber-500/50 text-xs font-bold hover:bg-amber-900/60"
                      >
                        <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                        <span>{t('assessment.hint_button')}</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm font-semibold text-white leading-relaxed">{prompt}</p>

                {showHint && (
                  <div className="mt-3 p-3 rounded-lg bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">{t('assessment.hint_used')} </span>
                      <span>{hint}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Options List */}
              <div className="space-y-2.5">
                {options.map((opt: string, idx: number) => {
                  const isEliminated = eliminatedIndices.includes(idx);
                  if (isEliminated) {
                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-slate-800/40 bg-slate-900/20 text-slate-600 line-through text-xs select-none"
                      >
                        {opt}
                      </div>
                    );
                  }

                  const isSelected = selectedOption === idx;
                  let optionStyle = 'bg-slate-900/60 border-slate-700 text-slate-200 hover:border-cyan-500/60';

                  if (isAnswerSubmitted) {
                    if (idx === currentQ.correctAnswer) {
                      optionStyle = 'bg-emerald-950/60 border-emerald-400 text-emerald-200 font-bold ring-2 ring-emerald-500/30';
                    } else if (isSelected) {
                      optionStyle = 'bg-rose-950/60 border-rose-400 text-rose-200 font-bold';
                    } else {
                      optionStyle = 'bg-slate-900/40 border-slate-800 text-slate-500';
                    }
                  } else if (isSelected) {
                    optionStyle = 'bg-theme-card-hover border-theme-accent text-theme-main font-bold ring-2 ring-theme-accent/40';
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      disabled={isAnswerSubmitted}
                      className={`w-full p-3.5 rounded-xl border text-left rtl:text-right text-xs sm:text-sm transition-all flex items-center justify-between gap-3 ${optionStyle}`}
                    >
                      <span>{opt}</span>
                      {isAnswerSubmitted && idx === currentQ.correctAnswer && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      )}
                      {isAnswerSubmitted && isSelected && idx !== currentQ.correctAnswer && (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Deep Educational Feedback Box */}
              {isAnswerSubmitted && (
                <div
                  className={`p-4 rounded-xl border text-xs leading-relaxed space-y-2 ${selectedOption === currentQ.correctAnswer
                    ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-100'
                    : 'bg-rose-950/60 border-rose-500/60 text-rose-100'
                    }`}
                >
                  <div className="font-bold flex items-center justify-between text-sm pb-1 border-b border-current/20">
                    <div className="flex items-center gap-1.5">
                      {selectedOption === currentQ.correctAnswer ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          <span className="text-emerald-300 font-extrabold">{t('assessment.correct')}</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-rose-400" />
                          <span className="text-rose-300 font-extrabold">{t('assessment.incorrect')}</span>
                        </>
                      )}
                    </div>
                    {/* Instant Lesson Review Button */}
                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playUiClick();
                        onClose();
                        onReviewLesson(stage);
                      }}
                      className="flex items-center gap-1 text-[11px] underline opacity-90 hover:opacity-100"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'مراجعة شرح الدرس' : 'Review Lesson'}</span>
                    </button>
                  </div>

                  {/* Core Educational Principle Explanation */}
                  <div className="space-y-1.5">
                    <p>
                      <span className="font-bold text-white">
                        {selectedOption === currentQ.correctAnswer
                          ? (language === 'ar' ? '💡 المبدأ العلمي وراء صحة الإجابة:' : '💡 Core Educational Principle:')
                          : (language === 'ar' ? '🔍 لماذا الإجابة الصحيحة هي: ' : '🔍 Why the correct answer is: ')}
                      </span>
                      {selectedOption !== currentQ.correctAnswer && (
                        <span className="font-bold underline px-1 text-emerald-300">
                          {options[currentQ.correctAnswer as number]}
                        </span>
                      )}
                    </p>
                    <p className="opacity-95 leading-relaxed bg-black/30 p-2.5 rounded-lg border border-white/10">
                      {explanation}
                    </p>
                  </div>

                  {/* Educational Diagnostic Tip for Wrong Answers */}
                  {selectedOption !== null && selectedOption !== currentQ.correctAnswer && (
                    <div className="text-[11px] bg-rose-900/40 p-2.5 rounded-lg border border-rose-500/30 text-rose-200 flex items-start gap-2">
                      <Brain className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">
                          {language === 'ar' ? 'سبب الخطأ الشائع: ' : 'Common Misconception: '}
                        </span>
                        <span>{getMisconceptionHint(currentQ.objectiveId, language)}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
              ) : (
              // Results Screen
              <div className="space-y-6 text-center py-4">
                <div
                  className={`inline-flex items-center justify-center p-4 rounded-full border shadow-xl ${passedThreshold
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
                    : 'bg-rose-500/20 text-rose-400 border-rose-500/50'
                    }`}
                >
                  {passedThreshold ? <Trophy className="w-12 h-12" /> : <RotateCcw className="w-12 h-12" />}
                </div>

                <div>
                  <h4 className="text-xl font-bold text-white">
                    {passedThreshold ? t('assessment.pass_title') : t('assessment.fail_title')}
                  </h4>
                  <div className="text-4xl font-extrabold font-mono mt-2 text-cyan-300">
                    {finalPercentage}%
                  </div>
                  <p className="text-xs text-slate-300 mt-2 max-w-md mx-auto">
                    {passedThreshold
                      ? t('assessment.pass_msg', { score: finalPercentage })
                      : t('assessment.fail_msg', { score: finalPercentage })}
                  </p>
                </div>

                {!passedThreshold && weakObjectives.length > 0 && (
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-rose-500/30 text-left rtl:text-right max-w-lg mx-auto space-y-2.5">
                    <h5 className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                      <Brain className="w-4 h-4 text-rose-400" />
                      <span>{language === 'ar' ? 'مناطق تحتاج مراجعة:' : 'Focus Areas for Review:'}</span>
                    </h5>
                    <div className="space-y-2">
                      {weakObjectives.map((obj, i) => (
                        <div key={i} className="p-2.5 rounded-lg bg-black/30 border border-rose-500/20 text-xs space-y-1">
                          <div className="font-mono text-[10px] font-bold text-rose-300">{obj}</div>
                          <p className="text-slate-300 text-[11px] leading-relaxed">
                            {getMisconceptionHint(obj, language)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-center gap-3 pt-2">
                  {!passedThreshold && (
                    <button
                      onClick={() => {
                        audioManager.playUiClick();
                        onClose();
                        onReviewLesson(stage);
                      }}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>{t('assessment.review_lesson')}</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      audioManager.playUiClick();
                      onClose();
                    }}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white text-xs font-bold shadow-lg"
                  >
                    <span>{passedThreshold ? t('assessment.claim_rewards') : t('nav.retry')}</span>
                  </button>
                </div>
              </div>
          )}
            </div>

          {/* Footer Next Button */}
          {!isFinished && (
            <div className="flex items-center justify-end pt-3 border-t border-slate-800">
              {!isAnswerSubmitted ? (
                <button
                  onClick={handleSubmitAnswer}
                  disabled={selectedOption === null}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold shadow transition-all ${selectedOption !== null
                    ? 'theme-accent-btn cursor-pointer active:scale-95'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }`}
                >
                  {t('assessment.submit_answer')}
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl theme-accent-btn text-xs font-bold shadow-lg active:scale-95 transition-transform"
                >
                  <span>{currentIndex + 1 < questions.length ? t('assessment.next_question') : t('nav.finish')}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      );
};

