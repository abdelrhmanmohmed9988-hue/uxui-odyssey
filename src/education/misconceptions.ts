// ============================================================
// Shared Pedagogical Misconception Diagnostic Map
// Maps objectiveId → specific bilingual misconception guidance
// Used by: AssessmentModal, ComprehensiveExamModal
// ============================================================

export type MisconceptionEntry = { en: string; ar: string };

export const MISCONCEPTION_MAP: Record<string, MisconceptionEntry> = {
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
    en: "Nielsen's Heuristic #5 prioritizes designing away errors before they occur (constraints, confirmations, smart defaults) over crafting beautiful error messages after the fact.",
    ar: 'مبدأ نيلسن الخامس يقدّم منع الخطأ قبل وقوعه (قيود، تأكيدات، قيم افتراضية ذكية) على صياغة رسائل خطأ جميلة بعد حدوثه.',
  },
  UX_OBJ_KEYBOARD_NAV: {
    en: 'WCAG 2.4.7 (Focus Visible) requires a visible keyboard focus indicator so that the approximately 7% of users who rely on keyboard navigation always know where they are on the page.',
    ar: 'معيار WCAG 2.4.7 يشترط إطار تركيز مرئياً لمستخدمي لوحة المفاتيح — قرابة 7% من مستخدمي الويب يعتمدون على التنقل بالمفاتيح.',
  },
  UX_OBJ_MENTAL_MODEL: {
    en: "Mental models are the user's internal cognitive map of how a system works. When your interface matches the user's mental model, navigation feels invisible and intuitive.",
    ar: 'النموذج الذهني هو الخريطة الإدراكية الداخلية للمستخدم حول كيفية عمل النظام. حين يتطابق تصميمك مع هذا النموذج، يصبح التنقل شفافاً وبديهياً تماماً.',
  },
  UX_OBJ_HICKS_LAW: {
    en: "Hick's Law: T = b × log₂(n+1). Decision time grows logarithmically with the number of choices. Simplify menus, chunk forms, and use progressive disclosure to reduce cognitive burden.",
    ar: 'قانون هيك: T = b × log₂(n+1). زمن القرار يتضاعف لوغاريثمياً مع زيادة الخيارات. بسّط القوائم وجزّئ النماذج وطبّق التكشف التدريجي.',
  },
  UX_OBJ_JOURNEY_MAP: {
    en: 'User Journey Maps document the emotional highs and lows across all touchpoints — from first awareness to loyalty. They reveal hidden friction that analytics alone cannot capture.',
    ar: 'خرائط رحلة المستخدم توثق المد والجزر العاطفي عبر كل نقاط التواصل — من الوعي الأول حتى الولاء. تكشف احتكاكاً خفياً تعجز الإحصاءات وحدها عن رصده.',
  },
  UX_OBJ_FITTS_LAW: {
    en: "Fitts's Law: MT = a + b×log₂(D/W+1). Larger targets placed closer to the starting cursor position dramatically reduce interaction time — this is why desktop toolbars hug screen edges.",
    ar: 'قانون فيتس: MT = a + b×log₂(D/W+1). الأهداف الأكبر والأقرب تقلص زمن التفاعل بشكل درامي — لذا تلتصق أشرطة الأدوات بحواف الشاشة.',
  },
  UX_OBJ_MILLERS_LAW: {
    en: "Miller's Law: humans hold roughly 7±2 chunks in working memory at once. Use \"chunking\" (grouping related digits, options, or steps) to stay inside this cognitive window.",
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
    ar: 'مسارات التتبع توفر توجهاً مكانياً مستداماً في الهياكل العميقة، مما يقلص شعور "الضياع داخل الموقع" الذي يدفع المستخدمين للضغط على زر الرجوع أو المغادرة.',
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
    en: "The Think-Aloud Protocol's golden rule: never teach or lead participants. Neutral probing questions (\"What would you expect?\") reveal real mental models without contaminating them.",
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

export function getMisconceptionHint(objectiveId: string, lang: 'ar' | 'en'): string {
  const entry = MISCONCEPTION_MAP[objectiveId];
  if (!entry) {
    return lang === 'ar'
      ? 'راجع مفاهيم هذا المحور في درس المرحلة وتأكد من فهم الفارق الجوهري بين الخيارات.'
      : "Review this objective's core concept in the stage lesson and focus on the key distinction between options.";
  }
  return lang === 'ar' ? entry.ar : entry.en;
}
