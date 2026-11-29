# 5. Project Directory & File Structure Plan

```
e:/PLAY/
├── .gitignore
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── index.html
├── firestore.rules
├── README.md
│
├── docs/
│   ├── 01_requirements_checklist.md
│   ├── 02_technical_architecture.md
│   ├── 03_database_and_security_design.md
│   ├── 04_asset_pipeline_specification.md
│   ├── 05_project_structure_plan.md
│   ├── 06_risk_and_mitigation_matrix.md
│   ├── 07_firebase_setup_guide.md
│   ├── 08_teacher_operating_manual.md
│   └── 09_testing_and_qa_handbook.md
│
├── public/
│   ├── favicon.svg
│   ├── manifest.json
│   ├── sw.js
│   └── assets/
│       ├── characters/
│       │   ├── male/
│       │   ├── female/
│       │   ├── shared/
│       │   ├── clothing/
│       │   └── animations/
│       ├── environments/
│       │   ├── ux/
│       │   ├── ui/
│       │   ├── interiors/
│       │   └── sky/
│       ├── portals/
│       │   ├── ux/
│       │   └── ui/
│       ├── props/
│       │   ├── chests/
│       │   ├── collectibles/
│       │   └── furniture/
│       ├── audio/
│       │   ├── ambient/
│       │   ├── movement/
│       │   ├── rewards/
│       │   └── portals/
│       ├── textures/
│       └── asset-manifests/
│           └── asset-manifest.json
│
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    │
    ├── types/
    │   ├── player.ts
    │   ├── education.ts
    │   ├── economy.ts
    │   ├── world.ts
    │   └── teacher.ts
    │
    ├── i18n/
    │   ├── index.ts
    │   ├── en.json
    │   └── ar.json
    │
    ├── stores/
    │   ├── usePlayerStore.ts
    │   ├── useEduStore.ts
    │   ├── useEconomyStore.ts
    │   ├── useSyncStore.ts
    │   ├── useSettingsStore.ts
    │   └── useTeacherStore.ts
    │
    ├── engine/
    │   ├── Engine.ts
    │   ├── WorldManager.ts
    │   ├── CharacterController.ts
    │   ├── CameraController.ts
    │   ├── PortalManager.ts
    │   ├── WeatherManager.ts
    │   ├── CollisionManager.ts
    │   ├── AudioManager.ts
    │   ├── ProceduralWorldBuilder.ts
    │   ├── ProceduralCharacterBuilder.ts
    │   └── shaders/
    │       ├── PortalEnergyShader.ts
    │       ├── WaterShader.ts
    │       └── HologramShader.ts
    │
    ├── education/
    │   ├── curriculum/
    │   │   ├── uxStages.ts       # 5 comprehensive UX stages
    │   │   ├── uiStages.ts       # 5 comprehensive UI stages
    │   │   └── objectives.ts
    │   ├── questions/
    │   │   ├── questionBank.ts   # 200+ pedagogical questions with hints/explanations
    │   │   ├── uxQuestions.ts
    │   │   └── uiQuestions.ts
    │   ├── StageRunner.ts
    │   ├── ExamEngine.ts
    │   └── RemediationController.ts
    │
    ├── services/
    │   ├── firebase.ts          # Firestore, Auth & Offline persistence config
    │   ├── indexedDbStorage.ts  # Local offline queue and caching
    │   └── syncService.ts       # Online/offline sync reconciliation
    │
    └── components/
        ├── common/
        │   ├── Button.tsx
        │   ├── Modal.tsx
        │   ├── Tabs.tsx
        │   └── Tooltip.tsx
        ├── auth/
        │   ├── StudentRegistration.tsx
        │   └── StudentLogin.tsx
        ├── hud/
        │   ├── HUD.tsx
        │   ├── Compass.tsx
        │   ├── ObjectiveTracker.tsx
        │   ├── CurrencyMeter.tsx
        │   ├── InteractionPrompt.tsx
        │   └── MobileControls.tsx
        ├── map/
        │   └── WorldMap.tsx
        ├── menu/
        │   ├── MainMenu.tsx
        │   ├── CharacterProfileTab.tsx
        │   ├── PathProgressTab.tsx
        │   ├── InventoryTab.tsx
        │   ├── ShopTab.tsx
        │   ├── LeaderboardTab.tsx
        │   └── SettingsTab.tsx
        ├── customizer/
        │   └── CharacterCustomizerModal.tsx
        ├── education/
        │   ├── MissionBriefingModal.tsx
        │   ├── LessonExplanationModal.tsx
        │   ├── InteractiveDemoModal.tsx
        │   ├── AssessmentQuizModal.tsx
        │   ├── AssessmentFeedbackModal.tsx
        │   ├── ComprehensiveExamModal.tsx
        │   └── RemediationModal.tsx
        └── teacher/
            ├── TeacherLogin.tsx
            ├── TeacherDashboard.tsx
            ├── StudentLiveMonitor.tsx
            ├── StudentProfileDrilldown.tsx
            ├── QuestionBankEditor.tsx
            ├── ExamSettingsManager.tsx
            └── ExportManager.tsx
```

