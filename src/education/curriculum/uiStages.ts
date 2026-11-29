import { StageMission } from '../../types/education';

export const UI_STAGES: StageMission[] = [
  // Stage 1
  {
    stageId: 'ui_1',
    path: 'ui',
    stageNumber: 1,
    titleEn: 'Visual Hierarchy & Scanning Patterns',
    titleAr: 'التسلسل الهرمي البصري وأنماط مسح العين',
    storyEn: 'Welcome to the Neon Metropolis of the UI Region. The city’s main financial ticker display is overwhelmed with chaotic text where every label is the same size and neon cyan color. Passersby cannot locate the emergency alerts. Apply scale, contrast, and visual weight to guide the eye using F-Patterns and Z-Patterns.',
    storyAr: 'أهلاً بك في المدينة التكنولوجية المستقبلية لمنطقة واجهة المستخدم. شاشة المعاملات المالية المركزية في المدينة تعاني من فوضى بصرية حيث تتساوى جميع العناوين في الحجم ولون النيون الأزرق، مما يعيق السكان عن قراءة تنبيهات الطوارئ. مهمتك هي استخدام المقياس والتباين والوزن البصري لتوجيه العين وفق أنماط القراءة (F و Z).',
    objectivesEn: [
      'Master the 5 levers of Visual Weight: Size, Color, Contrast, Alignment, and Repetition',
      'Leverage the F-Shaped Scanning Pattern for text-heavy layouts',
      'Implement the Z-Pattern for visual landing pages and hero sections',
      'Establish a clear, unambiguous Primary Call to Action (CTA)',
    ],
    objectivesAr: [
      'إتقان محاور الثقل البصري الخمسة: الحجم، واللون، والتباين، والمحاذاة، والتكرار',
      'توظيف نمط المسح البصري (F-Pattern) للمحتوى الغني بالنصوص والمقالات',
      'تطبيق نمط المسح البصري (Z-Pattern) لصفحات الهبوط والشاشات الترحيبية',
      'إنشاء زر إجراء رئيسي (Primary CTA) واضح لا تخطئه العين',
    ],
    rewardCoins: 100,
    rewardGems: 10,
    rewardKeys: 1,
    lessonExplanationEn: `Visual Hierarchy is the principle of arranging interface elements in order of visual importance. It ensures users naturally process the most critical information first.

Core Principles:
1. Visual Weight: Elements with higher contrast, larger size, saturated colors, and distinctive shapes attract the human eye first.
2. The F-Pattern: Eyetracking studies prove users read web pages in an F-shaped pattern: two horizontal sweeps at the top followed by a vertical downward scan on the left (or right in Arabic). Place key value propositions and navigation anchors along this path.
3. The Z-Pattern: For pages with minimal text and prominent imagery, the eye scans horizontally across the header, diagonals down to the lower left, and finishes across the lower right button.
4. Squint Test: If you squint at your interface and cannot immediately tell which element is most important, your visual hierarchy has failed.`,
    lessonExplanationAr: `التسلسل الهرمي البصري هو فن تنظيم وترتيب عناصر الشاشة حسب درجة أهميتها، مما يساعد المستخدم على استيعاب المعلومات الأهم أولاً وبشكل تلقائي.

المبادئ الأساسية:
1. الوزن البصري (Visual Weight): العناصر ذات الحجم الأكبر والتباين الأعلى والألوان الزاهية تجذب انتباه العين البشرية قبل غيرها.
2. نمط F للمسح البصري: أثبتت دراسات حركة العين أن القراء يمسحون صفحات الويب على شكل حرف F: مسحتان أفقيتان في الأعلى ثم مسحة رأسية لأسفل. يجب وضع الرسائل الجوهرية على هذا المسار.
3. نمط Z للمسح البصري: يُستخدم في الصفحات البصرية السريعة (مثل صفحات الهبوط)، حيث تبدأ العين من أعلى الزاوية اليسرى (أو اليمنى في العربي)، وتتحرك أفقياً، ثم تنحدر قطرياً إلى الأسفل لتستقر على زر الإجراء الرئيسي.
4. اختبار التحديق (Squint Test): عند التحديق بعينين شبه مغلقتين في الشاشة، يجب أن يظل العنصر الأكثر أهمية ظاهراً بوضوح دون التباس.`,
    interactiveDemoId: 'demo_visual_hierarchy',
  },

  // Stage 2
  {
    stageId: 'ui_2',
    path: 'ui',
    stageNumber: 2,
    titleEn: 'Color Systems, Accessible Contrast & Design Tokens',
    titleAr: 'نظم الألوان، التباين الشامل، ورموز التصميم (Design Tokens)',
    storyEn: 'The Quantum Lab interface uses low-contrast gray text on darker gray panels, making diagnostics invisible to scientists with visual impairments. Furthermore, red and green status indicators confuse color-blind personnel. Overhaul the palette using the 60-30-10 Rule, WCAG AA/AAA contrast ratios, and accessible semantic colors.',
    storyAr: 'تستخدم واجهة مختبر كوانتوم نصوصاً رمادية منخفضة التباين على خلفيات داكنة، مما يعطل العلماء ذوي الرؤية الضعيفة. كما أن استخدام اللونين الأحمر والأخضر فقط في الحالات يربك المصابين بعمى الألوان. أعد بناء لوحة الألوان باستخدام قاعدة (60-30-10) ونسب تباين WCAG العالمية والرموز الدلالية الشاملة.',
    objectivesEn: [
      'Apply the 60-30-10 Rule (Dominant, Secondary, Accent colors)',
      'Enforce WCAG 2.1 AA (4.5:1 for body, 3:1 for large text) and AAA standards',
      'Design accessible semantic status colors (Success, Warning, Error, Info)',
      'Construct a scalable Design Token system for Light and Dark modes',
    ],
    objectivesAr: [
      'تطبيق قاعدة (60-30-10) لتوزيع الألوان: المهيمنة، والثانوية، ولون التمييز التفاعلي',
      'الالتزام بمعايير تباين WCAG 2.1 بمستوى AA (تباين 4.5:1 للنصوص) ومستوى AAA',
      'تصميم ألوان الحالات الدلالية (النجاح، والتحذير، والخطأ، والمعلومات) مع الرموز التعبيرية',
      'بناء منظومة رموز التصميم (Design Tokens) لضمان التوافق بين الوضع الفاتح والداكن',
    ],
    rewardCoins: 120,
    rewardGems: 12,
    rewardKeys: 1,
    lessonExplanationEn: `Color in UI design is functional, not decorative. It communicates state, creates brand recognition, and directs user attention.

Key Color Principles:
1. The 60-30-10 Rule:
   - 60% Dominant Base: Background and neutral surface canvas (e.g. clean slate or dark obsidian).
   - 30% Structural Secondary: Cards, sidebars, borders, and secondary typography.
   - 10% Accent Call-to-Action: Reserved strictly for primary buttons, active badges, and key alerts.
2. WCAG Contrast Ratios:
   - Normal text requires at least a 4.5:1 contrast ratio against its background.
   - Large bold text (18pt+ or 14pt bold) requires at least 3:1.
   - Never rely solely on color to convey meaning; always accompany status colors with icons or descriptive text for color-blind accessibility.
3. Design Tokens: Defining colors as semantic variables (e.g. \`--color-surface-primary\`, \`--color-interactive-default\`) rather than raw hex values ensures cohesive theming and dark mode support.`,
    lessonExplanationAr: `اللون في تصميم الواجهات أداة وظيفية قبل أن يكون عنصراً جمالياً. فاللون ينقل الحالة، ويبني الهوية، ويوجه تركيز المستخدم.

قواعد الألوان الرقمية:
1. قاعدة 60-30-10:
   - 60% لون الخلفية الأساسي: المساحة المحايدة الأكبر للشاشة (مثل درجات الرمادي الداكن أو الفاتح).
   - 30% اللون الثانوي الهيكلي: البطاقات، القوائم الجانبية، والحدود الفاصلة.
   - 10% لون التمييز التفاعلي (Accent): مخصص حصرياً للأزرار الرئيسية والتنبيهات الهامة.
2. نسب التباين وفق WCAG:
   - النصوص العادية تتطلب نسبة تباين لا تقل عن 4.5:1 مقابل لون الخلفية.
   - النصوص الكبيرة (18 نقطة فما فوق) تتطلب نسبة لا تقل عن 3:1.
   - لا تعتمد على اللون وحده مطلقاً لتوصيل المعنى؛ اربط الألوان دائماً بأيقونات واضحة لمراعاة ذوي عمى الألوان.
3. رموز التصميم (Design Tokens): تعريف الألوان كمتغيرات وظيفية دلالية بدلاً من كتابة كود اللون الخام لتسهيل دعم الوضع الداكن والفاتح.`,
    interactiveDemoId: 'demo_color_tokens',
  },

  // Stage 3
  {
    stageId: 'ui_3',
    path: 'ui',
    stageNumber: 3,
    titleEn: 'Digital Typography & The 8pt Spatial Grid System',
    titleAr: 'التيبوغرافيا الرقمية ونظام الشبكة المكانية (8pt Grid)',
    storyEn: 'The Central Technology Library has unreadable documentation where line heights are suffocated, fonts clash wildly, and random pixel margins create jagged, misaligned layouts. Establish typographic rhythm using harmonious type scales, proportional line spacing (leading), and the industry-standard 8pt spatial grid system.',
    storyAr: 'يعاني التوثيق التقني للمدينة من صعوبة قراءة بالغة، حيث تلتصق السطور ببعضها وتتضارب أنواع الخطوط وتتفاوت الهوامش بشكل عشوائي ومائل. مهمتك هي ضبط الإيقاع الطباعي باستخدام مقياس الخط المتناغم ومسافات الأسطر المناسبة وتطبيق نظام الشبكة المكانية القياسي (8pt Grid).',
    objectivesEn: [
      'Construct a modular Type Scale (Major Second, Major Third, or Perfect Fourth)',
      'Optimize Line Length (45–75 characters per line) and Line Height (140%–160%)',
      'Implement the 8pt Grid System for consistent padding, margins, and component heights',
      'Differentiate between macro white space (layout margins) and micro white space (line spacing)',
    ],
    objectivesAr: [
      'بناء مقياس طباعي متناغم (Modular Type Scale) للعناوين والنصوص الفرعية',
      'ضبط طول السطر المثالي للقراءة (45 إلى 75 حرفاً في السطر) وارتفاع السطر (140% إلى 160%)',
      'تطبيق نظام الشبكة المكانية (8pt Grid) لتوحيد الهوامش والأبعاد والمحاذاة',
      'الموازنة بين المساحات البيضاء الكبيرة (Macro Space) والمساحات الدقيقة بين العناصر (Micro Space)',
    ],
    rewardCoins: 140,
    rewardGems: 15,
    rewardKeys: 1,
    lessonExplanationEn: `Typography is 90% of user interface design. Good typography establishes a voice, guides scanning, and eliminates reading fatigue.

Typography & Spacing Rules:
1. Type Scale: Rather than guessing font sizes, multiply sizes by a fixed mathematical ratio (e.g. Major Third 1.25: 12px, 14px, 16px, 20px, 24px, 32px, 40px).
2. Vertical Rhythm & Line Height (Leading): Body text requires a line height of roughly 140% to 160% of font size to provide comfortable breathing room between sentences.
3. The 8pt Grid System: All spatial dimensions (paddings, margins, icon sizes, component heights) should be multiples of 8 (8, 16, 24, 32, 40, 48...). For micro adjustments, a half-step of 4pt is permitted.
4. White Space as an Active Element: White space is not "empty space"; it groups related items (Gestalt Principle of Proximity) and prevents cognitive overload.`,
    lessonExplanationAr: `التيبوغرافيا تمثل أكثر من 90% من تصميم واجهات المستخدم. الخط الجيد يمنح الواجهة صوتاً احترافياً ويمنع إجهاد العين أثناء القراءة.

قواعد التيبوغرافيا والمسافات:
1. مقياس الخط التوافقي (Type Scale): بدلاً من اختيار أحجام عشوائية، يتم مضاعفة حجم الخط وفق نسبة رياضية متناسقة (مثل: 12، 14، 16، 20، 24، 32، 40 بكسل).
2. ارتفاع السطر (Line Height): تحتاج نصوص الفقرات إلى ارتفاع سطر يعادل 140% إلى 160% من حجم الخط لتوفير مساحة مريحة للقراءة.
3. نظام الشبكة الثماني (8pt Grid): يجب أن تكون جميع الهوامش والمسافات وأبعاد الأزرار والأيقونات من مضاعفات الرقم 8 (8، 16، 24، 32، 40، 48 بكسل)، مع إمكانية استخدام 4 بكسل للحالات الدقيقة.
4. المساحة البيضاء كعنصر فعال: الفراغ ليس مساحة ضائعة، بل هو أداة فعالة لتجميع العناصر المتشابهة (مبدأ التقارب لجشطالت) وتوفير الراحة البصرية.`,
    interactiveDemoId: 'demo_type_grid',
  },

  // Stage 4
  {
    stageId: 'ui_4',
    path: 'ui',
    stageNumber: 4,
    titleEn: 'UI Component Architecture & Atomic Design',
    titleAr: 'هندسة المكونات ونظرية التصميم الذري (Atomic Design)',
    storyEn: 'Different engineering teams built separate sections of the Technology Hub using duplicate, mismatched buttons and conflicting form fields. Introduce Brad Frost’s Atomic Design methodology to organize a unified, modular UI Design System spanning atoms, molecules, organisms, and templates.',
    storyAr: 'قامت فرق هندسية مختلفة ببناء قطاعات متفرقة من مركز التكنولوجيا باستخدام أزرار وحقول إدخال متباينة وغير متسقة. مهمتك هي تطبيق منهجية التصميم الذري (Atomic Design) لبراد فروست لتأسيس نظام تصميم موحد يشمل الذرات، والجزيئات، والكائنات الحية، والقوالب المتكاملة.',
    objectivesEn: [
      'Master the 5 stages of Atomic Design: Atoms, Molecules, Organisms, Templates, Pages',
      'Design comprehensive Interactive States for components: Default, Hover, Active/Pressed, Focus, Disabled',
      'Construct accessible, responsive Card, Modal, and Navigation components',
      'Ensure strict component consistency across all platforms and viewport sizes',
    ],
    objectivesAr: [
      'إتقان المستويات الخمسة للتصميم الذري: الذرات، والجزيئات، والكائنات، والقوالب، والصفحات',
      'تصميم الحالات التفاعلية الكاملة للمكونات: الافتراضية، والتحويم (Hover)، والضغط (Active)، والتركيز (Focus)، والتعطيل (Disabled)',
      'بناء مكونات متجاوبة وشاملة: البطاقات (Cards)، النوافذ المنبثقة (Modals)، وعناصر التنقل',
      'ضمان الاتساق المطلق للمكونات عبر مختلف الأجهزة وأحجام الشاشات',
    ],
    rewardCoins: 160,
    rewardGems: 18,
    rewardKeys: 1,
    lessonExplanationEn: `A component-based UI architecture ensures consistency, maintainability, and rapid development across complex applications.

Brad Frost's Atomic Design Framework:
1. Atoms: Basic foundational building blocks that cannot be broken down further without losing their meaning (e.g. color tokens, typography, icons, input fields, buttons).
2. Molecules: Simple groups of atoms bonded together to perform a single cohesive task (e.g. a search input atom + a button atom = a Search Box molecule).
3. Organisms: Complex, distinct UI sections composed of molecules and atoms (e.g. a global Header containing navigation links, search box, and profile menu).
4. Templates: Page-level wireframes that arrange organisms into a structural layout.
5. Pages: Specific instances of templates filled with real production content.
6. Component States: Every button and input must visually express its state: Default, Hover, Active/Pressed, Keyboard Focus (visible focus ring for a11y), and Disabled.`,
    lessonExplanationAr: `تضمن بنية المكونات الموحدة الحفاظ على اتساق النظام البرمجي وسرعة تطويره عبر التطبيقات الكبيرة.

منهجية التصميم الذري (Atomic Design):
1. الذرات (Atoms): اللبنات الأساسية الصغرى التي لا يمكن تجزئتها (مثل: الألوان، والخطوط، والأيقونات، وأزرار الضغط، وحقول الإدخال).
2. الجزيئات (Molecules): اتحاد بسيط لعدة ذرات لتنفيذ مهمة واحدة ومحددة (مثل: حقل إدخال + زر بحث = شريط البحث).
3. الكائنات الحية (Organisms): تجميعات أكبر وأكثر تعقيداً تشكل قسماً كاملاً في الواجهة (مثل: الترويسة العلوية Header التي تضم الشعار وقائمة التنقل وشريط البحث).
4. القوالب (Templates): الهيكل التخطيطي العام الذي يحدد أماكن توزيع الكائنات في الصفحة.
5. الصفحات (Pages): التطبيق الواقعي النهائي للقالب ممتلئاً بالبيانات الحقيقية والصور.
6. حالات المكونات: يجب أن يدعم كل زر الحالات التفاعلية: الافتراضية، والتحويم بالفأرة، والضغط، وحلقة التركيز للوحة المفاتيح (Focus Ring)، وحالة التعطيل.`,
    interactiveDemoId: 'demo_atomic_design',
  },

  // Stage 5
  {
    stageId: 'ui_5',
    path: 'ui',
    stageNumber: 5,
    titleEn: 'Micro-Interactions, Motion & State Feedback',
    titleAr: 'التفاعلات الدقيقة، الحركة (Motion)، والتغذية الراجعة للحالات',
    storyEn: 'The gateway to the UI Comprehensive Exam is at hand! The futuristic interface of the Master Terminal operates correctly under the hood, but feels cold, stiff, and lifeless to users. Implement purposeful micro-interactions, smooth easing curves, skeleton loaders, and tactile feedback to breathe life and delight into the design.',
    storyAr: 'بوابة الاختبار الشامل لواجهة المستخدم مفتوحة أمامك! واجهة المحطة المركزية تعمل برمجياً بشكل سليم لكنها تبدو جامدة وميتة في نظر المستخدمين. أضف تفاعلات دقيقة هادفة، ومنحنيات حركة سلسة (Easing Curves)، وشاشات تحميل هيكلية (Skeleton Loaders)، واستجابات بصرية ملموسة لبث الحياة والبهجة في التصميم.',
    objectivesEn: [
      'Deconstruct the 4 stages of Micro-interactions: Trigger, Rules, Feedback, and Loops/Modes',
      'Apply physics-based Easing Curves (Ease-out for entry, Ease-in for exit, Spring motion)',
      'Design communicative Loading Skeletons rather than jarring spinners',
      'Enforce the 100ms–300ms sweet spot for UI animation durations to prevent user fatigue',
    ],
    objectivesAr: [
      'تحليل مراحل التفاعل الدقيق الأربع: المحفز (Trigger)، والقواعد (Rules)، والتغذية الراجعة، والحلقات (Loops)',
      'تطبيق منحنيات الحركة الفيزيائية الطبيعية (Ease-Out للدخول، و Ease-In للخروج، والحركة المرنة)',
      'تصميم شاشات التحميل الهيكلية (Skeleton Screens) بدلاً من مؤشرات التحميل الدوارة المزعجة',
      'الالتزام بالمدة الزمنية الذهبية للحركات (100 إلى 300 ملي ثانية) لتجنب بطء التفاعل وإجهاد المستخدم',
    ],
    rewardCoins: 200,
    rewardGems: 25,
    rewardKeys: 2,
    lessonExplanationEn: `Micro-interactions are subtle product moments that accomplish a single task while enhancing user delight and system transparency.

Dan Saffer's 4-Part Structure of Micro-interactions:
1. Trigger: The catalyst that initiates the interaction (user-initiated click, or system-initiated notification).
2. Rules: The underlying logic dictating what happens when triggered.
3. Feedback: The sensory reaction the user experiences (subtle color transition, tactile bounce, audio confirmation).
4. Loops & Modes: The meta-rules that govern the interaction over time (e.g. countdown timers, mute toggles).

Motion Principles:
- Duration: Keep UI animations between 150ms and 300ms. Anything over 400ms feels sluggish; anything under 100ms is imperceptible.
- Natural Easing: Never use linear motion for UI elements! Use Ease-Out (deceleration) when elements enter the screen, and Ease-In (acceleration) when elements exit.
- Skeleton Screens: Show pulsing placeholder outlines of the content layout while data loads. This drastically lowers perceived waiting time compared to generic spinning wheels.`,
    lessonExplanationAr: `التفاعلات الدقيقة هي اللمسات البصرية والصوتية الخفيفة التي تؤكد للمستخدم نجاح إجرائه وتبث روح الحيوية والجاذبية في التطبيق.

أركان التفاعل الدقيق الأربعة لدان سافر:
1. المحفز (Trigger): الشرارة التي تبدأ التفاعل (مثل نقر المستخدم على زر الحفظ، أو إشعار قادم من النظام).
2. القواعد (Rules): المنطق الذي يحدد ماذا يحدث برمجياً عند الضغط.
3. التغذية الراجعة (Feedback): الاستجابة التي يراها ويسمعها المستخدم (مثل تحول الزر للون الأخضر مع علامة صح وصوت رنين خفيف).
4. الحلقات والأوضاع (Loops & Modes): القواعد المستمرة للتفاعل (مثل مؤقت العد التنازلي).

قواعد الحركة في الواجهات:
- المدة الزمنية: يجب أن تتراوح مدة الحركة بين 150 و 300 ملي ثانية. الحركة أطول من 400 ملي ثانية تجعل التطبيق يبدو بطيئاً، وأقل من 100 ملي ثانية لا تلاحظها العين.
- منحنيات التباطؤ (Easing): تجنب الحركة الخطية الرتيبة (Linear)! استخدم التباطؤ (Ease-Out) عند دخول العناصر، والتسارع (Ease-In) عند خروجها.
- الشاشات الهيكلية (Skeleton Screens): عرض هياكل رمادية نابضة لشكل المحتوى القادم أثناء التحميل يقلل شعور المستخدم بطول فترة الانتظار مقارنة بالمؤشرات الدوارة.`,
    interactiveDemoId: 'demo_micro_interactions',
  },
];

