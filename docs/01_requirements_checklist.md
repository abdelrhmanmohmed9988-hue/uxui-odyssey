# 1. Master Requirements Traceability & Compliance Matrix

## Project: 3D Open-World Educational Game for UX & UI Design
**Target Audience:** Students aged 13–16 (Middle/High School)  
**Languages Supported:** Arabic (RTL) & English (LTR)  
**Target Platforms:** Desktop (Windows, macOS, Linux Modern Browsers) & Mobile (Android, iOS PWA / WebGL)  
**Budget Strategy:** Free-First Policy (Zero unauthorized expenditure)

---

| ID | Specification Section | Requirement Description | Implementation Architecture | Phase | Status |
|:---|:---|:---|:---|:---:|:---:|
| **REQ-01** | §1 Studio Roles | Act as 14 specialized game studio disciplines | Modular agent workflows, clean domain separation | Phase 1–11 | Active |
| **REQ-02** | §2 General Rules | Complete playable game; no fake buttons, no static screenshots | Functional React + Three.js code with real interactivity | Phase 1–11 | Active |
| **REQ-03** | §2 Localization | Dual language (Arabic & English), true RTL/LTR dynamic switching | `src/i18n/` dictionary with bidirectional UI layout | Phase 4, 9 | Planned |
| **REQ-04** | §3.1 Connected World | One large connected explorable 3D world, 2 distinct regions | Three.js continuous terrain chunk system | Phase 4 | Planned |
| **REQ-05** | §3.2 UX Region | Natural Modern City: green terrain, water, glass buildings, benches | Procedural & GLB natural landscape, modern architectural models | Phase 3, 4 | Planned |
| **REQ-06** | §3.3 UI Region | Futuristic Tech City: skyscrapers, neon lighting, holographic screens | Procedural shaders, emissive neon materials, sci-fi geometry | Phase 3, 4 | Planned |
| **REQ-07** | §3.4 Accessible Interiors | Selected buildings enterable with rooms, screens, interactive devices | Seamless interior transitions, collision bounds, interior props | Phase 4 | Planned |
| **REQ-08** | §3.5 Exploration & Secrets | Hidden treasure chests, exploration paths, landmarks, secrets | World discovery manager, spatial triggers, persistent chest state | Phase 4, 6 | Planned |
| **REQ-09** | §4.1–4.2 Player Characters | Realistic stylized 3D male & female human characters (age 13–16) | Dual humanoid rigged models, believable anatomy, explorer outfit | Phase 3, 4 | Planned |
| **REQ-10** | §4.3 Character Customizer | Skin tone, face, eyes, hair, body proportions, clothing, accessories | Dynamic material and mesh swap modular system | Phase 4 | Planned |
| **REQ-11** | §4.4 Clothing System | Separate jackets, shirts, pants, shoes, gloves, backpacks, sets | Modular attachment hierarchy and skinning morphs | Phase 3, 4 | Planned |
| **REQ-12** | §4.5 Character Animations | Idle, Walk, Run, Jump, Turn, Look, Interact, Sit, Success, Fail, Celebrate | Three.js `AnimationMixer` with state machine blending | Phase 3, 4 | Planned |
| **REQ-13** | §5.1 Camera Modes | Smooth third-person follow & first-person camera switching | Raycast collision avoidance camera controller | Phase 4 | Planned |
| **REQ-14** | §5.2 Desktop Controls | Keyboard (WASD), mouse look, jump, run, interact, camera switch, menu | Desktop input manager with pointer lock & keybinds | Phase 4 | Planned |
| **REQ-15** | §5.3 Mobile Controls | Virtual touch joystick, drag rotation, action buttons (jump, interact) | Dedicated responsive touch overlay with multi-touch | Phase 4, 9 | Planned |
| **REQ-16** | §6.1 Day/Night System | Dynamic 24h lighting cycle + manual time slider in settings | Hemispheric & directional sun/moon controller + sky shader | Phase 4 | Planned |
| **REQ-17** | §6.2 Weather System | Clouds, fog, rain, night sky with stars, dynamic atmospheric mood | Particle weather system + volumetric fog + starfield mesh | Phase 4 | Planned |
| **REQ-18** | §6.3 Audio Systems | Environment, movement, rewards, portals, mute & volume sliders | Web Audio API spatial synth + high-fidelity audio engine | Phase 4 | Planned |
| **REQ-19** | §7 Portal System | Two circular mechanical portals with rotating rings, energy core & VFX | Animated multi-ring mesh, pulsing energy shader, particle burst | Phase 4 | Planned |
| **REQ-20** | §8.1 Holographic HUD | Mission, objective, compass, distance, points, currency, rank | Glassmorphism holographic CSS overlay | Phase 4 | Planned |
| **REQ-21** | §8.2 Interactive World Map | Interactive 2D/3D map with zoom, pins, regions, player marker | Real-time map coordinate projector with radar pins | Phase 4 | Planned |
| **REQ-22** | §8.3 Main Menu & Profile | Profile, Map, UX Path, UI Path, Inventory, Shop, Leaderboard, Settings | Modular tabbed pause/hub menu | Phase 4, 6 | Planned |
| **REQ-23** | §9.1 Two Independent Paths | Independent UX and UI paths; start either, switch anytime | Decoupled progress tracking state stores | Phase 5 | Planned |
| **REQ-24** | §9.2 10 Learning Stages | Exactly 5 UX stages + 5 UI stages = 10 stages total | Comprehensive curriculum design (accurate UX/UI pedagogy) | Phase 5 | Planned |
| **REQ-25** | §9.3 Stage Structure | Story -> Objectives -> Lesson Explanation -> Application -> Assessment | Linear progression step machine inside stage runner | Phase 5 | Planned |
| **REQ-26** | §10.1 Stage Assessments | 20 questions per stage (200 total), diverse interactive question types | Assessment engine (MCQ, True/False, Drag & Drop, Error Find) | Phase 5 | Planned |
| **REQ-27** | §10.2 Feedback & Hints | Immediate answer feedback, detailed pedagogical reason, 1 hint | Feedback modal, pedagogical explanation generator | Phase 5 | Planned |
| **REQ-28** | §10.3 Passing & Gating | 70% passing threshold; lock next stage until current passed | Strict progression guard in progress store | Phase 5 | Planned |
| **REQ-29** | §10.4 Remediation & Retakes | Review weak areas, configurable attempt limits | Lesson review re-routing with attempt counter | Phase 5 | Planned |
| **REQ-30** | §10.5 Question Bank | Structured bank: ID, text, options, explanation, difficulty, tags | JSON & Firestore question bank with CRUD API | Phase 5, 8 | Planned |
| **REQ-31** | §11.1 UX Exam | 30 questions covering all 5 UX stages, 70% passing score | UX comprehensive exam runner | Phase 5 | Planned |
| **REQ-32** | §11.2 UI Exam | 30 questions covering all 5 UI stages, 70% passing score | UI comprehensive exam runner | Phase 5 | Planned |
| **REQ-33** | §11.3 Final Comprehensive Exam | 60 questions covering UX and UI, unlocked after both paths passed | Final master exam runner | Phase 5 | Planned |
| **REQ-34** | §11.4 Practice Exams & Reports | 1 practice exam per path, detailed post-exam diagnostic report | Practice mode & diagnostic report generator | Phase 5 | Planned |
| **REQ-35** | §11.5 Remediation Hall & Teacher | 3D remediation hall with 3D Virtual Teacher (Arabic narration) | 3D remediation room scene with virtual mentor | Phase 5 | Planned |
| **REQ-36** | §12.1 Currency System | Three currencies: Coins, Gems, Keys | Currency wallet with balance integrity | Phase 6 | Planned |
| **REQ-37** | §12.3 Treasure Chests | Common, Rare, Legendary chests with distinct visuals & loot tables | 3D interactive chests with opening animation & loot drops | Phase 6 | Planned |
| **REQ-38** | §12.4 Shop System | Outfits, shoes, hair, accessories, tools, visual effects, emotes | In-game 3D shop booth & UI catalog | Phase 6 | Planned |
| **REQ-39** | §12.5 Purchased Assistance | Optional 50/50 hint purchase that does not deduct rank points | Currency transaction with protected leaderboard score | Phase 6 | Planned |
| **REQ-40** | §12.6 Leaderboard Rules | Top 10 leaderboard by points; replay anti-abuse; no point deductions | Point transaction validator with replay prevention | Phase 6, 7 | Planned |
| **REQ-41** | §12.7 Achievements & Trophies | Badges, medals, ranks (Beginner->Legendary), UX/UI/Final certificates | Achievement unlock engine & printable/exportable certs | Phase 6 | Planned |
| **REQ-42** | §13 Character Inventory | Rotatable 3D preview, equip/unequip slots, stats | Character preview renderer & equipment manager | Phase 4, 6 | Planned |
| **REQ-43** | §14.1–14.2 Student Auth | Name + Boy/Girl -> auto-generated secure unpredictable code login | Secure access code generator & session exchange | Phase 7 | Planned |
| **REQ-44** | §14.4 Security & Data Privacy | Student record isolation, server validation, Firestore rules | Restrictive Firestore rules, no client secrets | Phase 7 | Planned |
| **REQ-45** | §15 Firebase Architecture | Cloud Firestore, Auth, Storage, Hosting, offline persistence | Firebase SDK v11 integration with offline emulator support | Phase 7 | Planned |
| **REQ-46** | §16 Offline Sync | PWA caching, local progress queue in IndexedDB, auto-sync | Service Worker + Workbox + IndexedDB synchronization queue | Phase 7 | Planned |
| **REQ-47** | §17.1–17.3 Teacher Dashboard | Teacher auth, live student monitoring, statistics, metrics | Protected teacher dashboard with real-time Firestore listeners | Phase 8 | Planned |
| **REQ-48** | §17.4–17.6 Teacher Features | Notifications, search, student profiles, Excel & PDF export | Real-time alerts, search filter, jsPDF & SheetJS export | Phase 8 | Planned |
| **REQ-49** | §17.7–17.8 Question & Exam Admin | CRUD for question bank, exam passing %, attempt limits, timer | Administrative management panels | Phase 8 | Planned |
| **REQ-50** | §18–20 Asset Pipeline & Library | Free-first budget, GLB/GLTF models, textures, audio, manifest | Asset manifest schema, procedural & generated assets | Phase 2, 3 | Planned |
| **REQ-51** | §21 Technical Architecture | Modular code, Three.js + React + Vite + TS, separation of concerns | Professional clean layered architecture | Phase 1–11 | Active |
| **REQ-52** | §22 PWA & Device Support | PWA installable, adaptive quality (Low/Med/High/Auto), mobile-ready | Manifest.json, service worker, dynamic resolution scaler | Phase 9 | Planned |
| **REQ-53** | §27 QA & Comprehensive Testing | Character, world, education, economy, firebase, teacher, device | Automated unit/integration tests & interactive QA checklist | Phase 10 | Planned |
| **REQ-54** | §30 Delivery Package | Complete source code, assets, Firebase docs, guides, reports | Fully packaged production repository & documentation | Phase 11 | Planned |

