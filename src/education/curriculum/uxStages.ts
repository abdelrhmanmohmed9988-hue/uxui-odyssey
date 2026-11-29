import { StageMission } from '../../types/education';

export const UX_STAGES: StageMission[] = [
  // Stage 1
  {
    stageId: 'ux_1',
    path: 'ux',
    stageNumber: 1,
    titleEn: 'Foundations of User-Centered Design & Empathy',
    titleAr: 'أسس التصميم المتمحور حول المستخدم والتعاطف',
    storyEn: 'Welcome to the UX Research Pavilion in the Natural City. A civic community portal was launched, but residents find it confusing and frustrating to report local park issues. Your mission is to interview users, uncover real pain points, and craft empathetic User Personas.',
    storyAr: 'أهلاً بك في جناح أبحاث تجربة المستخدم في المدينة الطبيعية. تم إطلاق بوابة مجتمعية لسكان المدينة، لكن السكان يجدون صعوبة بالغة وإحباطاً عند الإبلاغ عن مشكلات الحدائق العامة. مهمتك هي إجراء مقابلات مع المستخدمين واكتشاف نقاط الألم وصياغة شخصيات المستخدمين التمثيلية.',
    objectivesEn: [
      'Differentiate between UX (User Experience) and UI (User Interface)',
      'Identify user goals, frustrations, and underlying pain points',
      'Create realistic, data-informed User Personas',
      'Apply empathy mapping to prioritize real human needs over assumptions',
    ],
    objectivesAr: [
      'التمييز بدقة بين تجربة المستخدم (UX) وواجهة المستخدم (UI)',
      'تحديد أهداف المستخدمين وإحباطاتهم ونقاط الألم الحقيقية',
      'إنشاء شخصيات مستخدمين تمثيلية واقعية مبنية على البيانات',
      'تطبيق خرائط التعاطف لتقديم الاحتياجات الإنسانية على الافتراضات الشخصية',
    ],
    rewardCoins: 100,
    rewardGems: 10,
    rewardKeys: 1,
    lessonExplanationEn: `User Experience (UX) design is the holistic process of designing products that provide meaningful, relevant, and frictionless experiences to human users. 

Key Core Principles:
1. UX vs UI: UX focuses on the overall journey, problem-solving, usability, and architecture. UI focuses on the visual presentation, typography, colors, and interactive controls.
2. Empathy: Designers must discard their personal assumptions and listen deeply to users through interviews and observations.
3. Personas: Archetypal representations of your target audience that summarize their behavioral patterns, motivations, goals, and technological comfort levels.
4. The 5 Why's Technique: Asking "Why" repeatedly to discover the root cause of a user's frustration rather than treating surface symptoms.`,
    lessonExplanationAr: `تصميم تجربة المستخدم (UX) هو العملية الشاملة لتصميم منتجات توفر تجارب مفيدة وذات مغزى وخالية من الاحتكاك للإنسان.

المبادئ الأساسية للمرحلة:
1. الفرق بين UX و UI: تركز تجربة المستخدم على الرحلة الكاملة وحل المشكلات وقابلية الاستخدام، بينما تركز واجهة المستخدم على المظهر المرئي والألوان والخطوط والأزرار.
2. التعاطف مع المستخدم: يجب على المصمم التخلي عن افتراضاته الشخصية والاستماع بعمق للمستخدمين عبر المقابلات والملاحظة الميدانية.
3. شخصيات المستخدمين (Personas): نماذج تمثيلية تلخص أنماط سلوك الجمهور المستهدف ودوافعهم وأهدافهم ومستويات كفاءتهم التقنية.
4. تقنية الأسئلة الخمسة (5 Whys): التكرار المنهجي لسؤال "لماذا" للوصول إلى الجذر الحقيقي للمشكلة بدلاً من معالجة الأعراض السطحية.`,
    interactiveDemoId: 'demo_empathy_map',
  },

  // Stage 2
  {
    stageId: 'ux_2',
    path: 'ux',
    stageNumber: 2,
    titleEn: 'Usability Heuristics & Digital Accessibility (a11y)',
    titleAr: 'معايير قابلية الاستخدام وسهولة الوصول الرقمي',
    storyEn: 'The Natural City Transit Terminal needs an urgent audit. Passengers with color vision deficiencies and elderly citizens cannot read departure screens or recover from accidental ticket cancellations. You must apply Jakob Nielsen’s 10 Usability Heuristics and WCAG accessibility standards to make the terminal inclusive for everyone.',
    storyAr: 'محطة قطارات المدينة الطبيعية بحاجة إلى تدقيق عاجل. يواجه كبار السن وذوو عمى الألوان صعوبة بالغة في قراءة شاشات الرحلات والتعافي عند إلغاء التذاكر بالخطأ. عليك تطبيق معايير جاكوب نيلسن العشرة وقواعد سهولة الوصول العالمية (WCAG) لجعل المحطة شاملة ومتاحة للجميع.',
    objectivesEn: [
      'Master Jakob Nielsen’s 10 Usability Heuristics',
      'Understand WCAG contrast ratios (minimum 4.5:1 for normal text)',
      'Design clear error prevention and error recovery states',
      'Ensure visibility of system status through continuous feedback',
    ],
    objectivesAr: [
      'إتقان المبادئ الاستكشافية العشرة لقابلية الاستخدام لجاكوب نيلسن',
      'فهم نسب تباين الألوان وفق إرشادات WCAG (حد أدنى 4.5:1 للنصوص العادية)',
      'تصميم آليات منع الأخطاء والتعافي السهل عند حدوث الخطأ',
      'ضمان وضوح حالة النظام من خلال التغذية الراجعة الفورية',
    ],
    rewardCoins: 120,
    rewardGems: 12,
    rewardKeys: 1,
    lessonExplanationEn: `Usability ensures that digital tools are effective, efficient, and satisfying to use.

Jakob Nielsen's Fundamental Usability Heuristics:
1. Visibility of System Status: Always keep users informed through prompt, clear feedback (e.g. progress bars, upload percentages).
2. Match Between System and the Real World: Speak the user's everyday language using familiar concepts, not technical jargon.
3. User Control and Freedom: Provide clearly marked "Emergency Exits" such as Undo, Redo, and Cancel.
4. Consistency and Standards: Users should not have to wonder whether different words, situations, or actions mean the same thing. Follow platform conventions.
5. Error Prevention: It is far better to prevent problems from occurring in the first place through confirmation dialogs and constraints.
6. Recognition Rather than Recall: Minimize memory load by making options and instructions clearly visible.
7. Accessibility (WCAG): Ensure high contrast ratios (minimum 4.5:1 for body copy), screen reader friendliness with semantic labels, and keyboard navigability.`,
    lessonExplanationAr: `تضمن قابلية الاستخدام أن تكون الأدوات الرقمية فعالة وسريعة ومريحة في الاستخدام اليومي.

المبادئ الاستكشافية العشرة لنيلسن:
1. وضوح حالة النظام: إبقاء المستخدم على علم دائم بما يجري من خلال تغذية راجعة فورية ومناسبة (مثل أشرطة التحميل ونسب التقدم).
2. التطابق مع العالم الحقيقي: التحدث بلغة المستخدم البسيطة واستخدام مفاهيم مألوفة بدلاً من المصطلحات التقنية المعقدة.
3. التحكم والحرية للمستخدم: توفير "مخارج طوارئ" واضحة مثل التراجع عن الإجراء (Undo) والإلغاء بسهولة.
4. الاتساق والمعايير: تجنب إرباك المستخدم بتغيير معاني الكلمات أو الأزرار، والالتزام بالمعايير الشائعة للمنصات.
5. منع الأخطاء: منع حدوث الخطأ مسبقاً عبر رسائل التأكيد والقيود المنطقية أفضل بكثير من كتابة رسائل خطأ جيدة بعد وقوعه.
6. التعرف بدلاً من التذكر: تقليل الجهد الذهني على المستخدم بجعل الخيارات والتعليمات واضحة ومرئية دائماً.
7. سهولة الوصول (Accessibility): توفير تباين ألوان كافٍ (لا يقل عن 4.5:1)، ودعم قارئات الشاشة، وإمكانية التنقل الكامل بلوحة المفاتيح.`,
    interactiveDemoId: 'demo_heuristics_audit',
  },

  // Stage 3
  {
    stageId: 'ux_3',
    path: 'ux',
    stageNumber: 3,
    titleEn: 'User Journeys, Task Flows & Mental Models',
    titleAr: 'رحلات المستخدم، تدفقات المهام، والخرائط الذهنية',
    storyEn: 'Visitors in the Civic Library get lost trying to reserve research study pods. Their mental model expects a fast 3-step checkout, but the current system forces them through 9 fragmented screens with conflicting choices. Map out their true user journey, identify friction points, and engineer a streamlined task flow.',
    storyAr: 'يضيع رواد المكتبة العامة أثناء محاولة حجز قاعات الدراسة والبحث. نموذجهم الذهني يتوقع عملية حجز سريعة في 3 خطوات بسيطة، بينما النظام الحالي يجبرهم على اجتياز 9 شاشات مجزأة بخيارات متضاربة. مهمتك هي رسم رحلة المستخدم وتحديد نقاط الاحتكاك وهندسة تدفق مهام سلس ومباشر.',
    objectivesEn: [
      'Distinguish between Mental Models and Implementation Models',
      'Construct end-to-end User Journey Maps across touchpoints',
      'Optimize task flows by reducing cognitive friction and extraneous steps',
      'Utilize Hick\'s Law to streamline decision-making speed',
    ],
    objectivesAr: [
      'التمييز بين النموذج الذهني للمستخدم (Mental Model) والنموذج البرمجي للنظام',
      'بناء خرائط رحلة المستخدم الكاملة عبر جميع نقاط الاتصال',
      'تحسين تدفق المهام عبر إزالة الخطوات غير الضرورية وتقليل الجهد الذهني',
      'تطبيق قانون هيك (Hick\'s Law) لتسريع اتخاذ القرارات وتقليل الخيارات المعقدة',
    ],
    rewardCoins: 140,
    rewardGems: 15,
    rewardKeys: 1,
    lessonExplanationEn: `How users perceive a system determines their satisfaction and completion speed.

Key Principles:
1. Mental Models: What the user believes about the system at hand. When the system's actual operation diverges from the user's mental model, errors and confusion explode.
2. Hick's Law: The time it takes to make a decision increases logarithmically with the number and complexity of choices. Simplify menus and multi-step forms by breaking them into bite-sized progressive stages.
3. User Journey Mapping: Visualizing the sequence of steps a user takes to achieve a goal, charting their actions, thoughts, and emotional highs and lows.
4. Task Flow Optimization: Designing the happy path with zero dead ends, obvious next steps, and minimal required clicks.`,
    lessonExplanationAr: `طريقة إدراك المستخدم للنظام تحدد مدى رضاه وسرعته في إنجاز أهدافه.

المفاهيم الجوهرية:
1. النموذج الذهني (Mental Model): ما يعتقده المستخدم في عقله حول كيفية عمل النظام. عندما يختلف تصميم النظام عن النموذج الذهني للمستخدم، تحدث الأخطاء ويزداد الإحباط.
2. قانون هيك (Hick\'s Law): الوقت المستغرق لاتخاذ القرار يزداد مع زيادة عدد الخيارات وتعقيدها. الحل هو تقليص الخيارات وتجزئة النماذج المعقدة إلى خطوات تدريجية بسيطة.
3. خريطة رحلة المستخدم: مخطط بصري يتبع خطوات المستخدم لتحقيق هدفه، ويوثق مشاعره وأفكاره ونقاط الضعف والعوائق خلال كل خطوة.
4. تحسين تدفق المهام: تصميم المسار السلس الخالي من النهايات المغلقة مع جعل الخطوة التالية بديهية وظاهرة دائماً.`,
    interactiveDemoId: 'demo_user_journey',
  },

  // Stage 4
  {
    stageId: 'ux_4',
    path: 'ux',
    stageNumber: 4,
    titleEn: 'Information Architecture (IA) & Navigation Systems',
    titleAr: 'هندسة المعلومات (IA) ونظم التصفح والتنقل',
    storyEn: 'The Natural City Online Museum houses 50,000 artifacts, but 80% are never discovered because the category menus use obscure academic classifications. Conduct Open and Closed Card Sorting with real students to build an intuitive, hierarchical Information Architecture and breadcrumb navigation.',
    storyAr: 'يضم متحف المدينة الطبيعية 50 ألف قطعة أثرية، لكن 80% منها لا يراه أحد لأن قوائم التصنيف تستخدم مصطلحات أكاديمية معقدة. قم بإجراء دراسات تصنيف البطاقات (Card Sorting) مع الطلاب لبناء هندسة معلومات هرمية بديهية ونظام تنقل بالتسلسل (Breadcrumbs).',
    objectivesEn: [
      'Master hierarchical, matrix, and sequential Information Architecture models',
      'Execute Open and Closed Card Sorting methodologies',
      'Design clear navigation patterns (Top bars, Side drawers, Bottom bars, Breadcrumbs)',
      'Optimize search indexing vs category browsing user behaviors',
    ],
    objectivesAr: [
      'إتقان نماذج هندسة المعلومات: الهرمية، والمصفوفة، والمتسلسلة',
      'تطبيق أساليب تصنيف البطاقات المفتوحة والمغلقة (Open & Closed Card Sorting)',
      'تصميم أنماط التنقل الواضحة (القوائم العلوية، الجانبية، السفلية، ومسار التتبع)',
      'الموازنة بين سلوك البحث المباشر وسلوك التصفح الاستكشافي عبر الفئات',
    ],
    rewardCoins: 160,
    rewardGems: 18,
    rewardKeys: 1,
    lessonExplanationEn: `Information Architecture (IA) is the structural design of shared information environments. It helps users find and manage information intuitively.

Key Concepts:
1. The 4 Pillars of IA:
   - Organization Systems: How content is categorized (chronological, alphabetical, topic-based).
   - Labeling Systems: How information is represented using familiar, unambiguous language.
   - Navigation Systems: How users move through content (global menus, local submenus, contextual links, breadcrumbs).
   - Search Systems: How users query and filter content when they have a specific target in mind.
2. Card Sorting:
   - Open Card Sorting: Users group content cards and create their own category names (great for discovery).
   - Closed Card Sorting: Users sort cards into pre-established categories (great for evaluating an existing architecture).
3. The 3-Click Rule Myth: Research proves users do not care how many clicks it takes, provided every click gives clear "Information Scent" that they are moving closer to their goal.`,
    lessonExplanationAr: `هندسة المعلومات (IA) هي فن تنظيم وهيكلة المحتوى الرقمي لمساعدة الناس على إيجاد ما يبحثون عنه بسهولة.

الركائز الأربع لهندسة المعلومات:
1. نظم التنظيم: كيفية تقسيم وتصنيف المحتوى (أبجدياً، زمنياً، أو حسب الموضوع والجمهور).
2. نظم التسمية (Labeling): استخدام كلمات وتسميات مألوفة وقاطعة وبعيدة عن الغموض.
3. نظم التنقل (Navigation): القوائم الرئيسية، والقوائم الفرعية، ومسارات التتبع (Breadcrumbs).
4. نظم البحث والتصفية: مساعدة المستخدم على الوصول للهدف مباشرة عبر الكلمات المفتاحية والفلاتر الذكية.
طرق تقييم هندسة المعلومات:
- تصنيف البطاقات المفتوح: يجمع المستخدمون البطاقات المتشابهة ويضعون أسماءً من عندهم للفئات (ممتاز في مرحلة الاكتشاف والتأسيس).
- تصنيف البطاقات المغلق: يوزع المستخدمون البطاقات على فئات محددة مسبقاً (ممتاز لتقييم واختبار الهيكل القائم).
- خرافة قاعدة النقرات الثلاث: أثبتت الدراسات أن عدد النقرات ليس هو المشكلة، المهم أن كل نقرة تعطي دليلاً واضحاً للمستخدم بأنه يقترب من هدفه.`,
    interactiveDemoId: 'demo_card_sort',
  },

  // Stage 5
  {
    stageId: 'ux_5',
    path: 'ux',
    stageNumber: 5,
    titleEn: 'Wireframing, Prototyping & Usability Testing',
    titleAr: 'التخطيط الهيكلي، النماذج الأولية، واختبارات الاستخدام',
    storyEn: 'You stand at the gate of the UX Comprehensive Exam! The final challenge before certification is to transform your research into low-fidelity wireframes, conduct think-aloud usability testing sessions with real teenagers, measure task completion rates, and iterate towards perfection.',
    storyAr: 'أنت الآن على أعتاب الاختبار الشامل لمسار تجربة المستخدم! التحدي الأخير قبل الشهادة هو تحويل جميع أبحاثك إلى مخططات هيكلية (Wireframes) منخفضة الدقة، وإجراء جلسات اختبار استخدام بطريقة التفكير بصوت عالٍ (Think-Aloud)، وقياس معدلات نجاح المهام وتطوير الحلول بروح التكرار الإيجابي.',
    objectivesEn: [
      'Create Low-Fidelity (Lo-Fi) vs High-Fidelity (Hi-Fi) interactive wireframes',
      'Facilitate Think-Aloud usability testing sessions with targeted tasks',
      'Calculate Usability Metrics: Task Success Rate, Time on Task, and Error Frequency',
      'Execute rapid design iterations based on empirical behavioral observations',
    ],
    objectivesAr: [
      'إنشاء مخططات هيكلية منخفضة الدقة (Lo-Fi) ونماذج تفاعلية عالية الدقة (Hi-Fi)',
      'إدارة جلسات اختبار قابلية الاستخدام بطريقة "التفكير بصوت عالٍ" مع مهام محددة',
      'قياس مؤشرات الأداء: معدل نجاح المهمة، الوقت المستغرق، وتكرار الأخطاء',
      'تطبيق التكرار السريع للتصميم بناءً على الملاحظات السلوكية الفعلية للمختبرين',
    ],
    rewardCoins: 200,
    rewardGems: 25,
    rewardKeys: 2,
    lessonExplanationEn: `Wireframes and usability testing bridge the gap between abstract user insights and concrete, validated digital solutions.

Key Methodologies:
1. Low-Fidelity Wireframes: Deliberately simple grayscale sketches or digital wireframes that focus purely on structure, content hierarchy, and functionality without color or styling distractions.
2. The Think-Aloud Protocol: Prompting participants to verbalize their thoughts, expectations, and doubts as they navigate a prototype.
3. Quantitative Usability Metrics:
   - Task Success Rate: Percentage of users who complete the task without assistance.
   - Time on Task: Duration in seconds to reach the goal.
   - Error Rate: Number of mistaken clicks or incorrect inputs made per task.
4. Steve Krug's "Don't Make Me Think": Every screen should be self-evident. When a button requires deciphering, usability has failed.`,
    lessonExplanationAr: `المخططات الهيكلية ونماذج الاستخدام هي الجسر العملي الذي ينقل الأبحاث النظرية إلى حلول رقمية مجربة ومثبتة.

المنهجيات الأساسية:
1. المخططات منخفضة الدقة (Lo-Fi): رسومات تخطيطية أولية بالأبيض والأسود والرمادي، تركز حصرياً على الهيكل وترتيب المحتوى والوظائف دون التشتت بالألوان والزخارف.
2. بروتوكول التفكير بصوت عالٍ (Think-Aloud Protocol): تشجيع المختبر على التحدث بما يدور في عقله أثناء تفاعله مع النموذج، وهو ما يكشف نقاط اللبس فوراً.
3. المقاييس الكمية لقابلية الاستخدام:
   - معدل نجاح المهمة (Task Success Rate): نسبة من أكملوا المهمة بنجاح دون مساعدة.
   - وقت إنجاز المهمة (Time on Task): الثواني المستغرقة للوصول للهدف.
   - معدل الأخطاء (Error Rate): عدد النقرات أو الإدخالات الخاطئة في كل مهمة.
4. مبدأ "لا تجعلني أفكر" (Don\'t Make Me Think): كل شاشة وعنصر يجب أن يكون بديهياً بذاته، وإذا اضطر المستخدم للتخمين فقد فشل التصميم.`,
    interactiveDemoId: 'demo_wireframe_tester',
  },
];

