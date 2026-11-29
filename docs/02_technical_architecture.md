# 2. Technical Stack and System Architecture Specification

## 2.1 Technology Evaluation & Stack Selection

| Layer | Selected Technology | Alternative Evaluated | Justification |
|:---|:---|:---|:---|
| **Core 3D Engine** | **Three.js (r170+)** with WebGL2 / WebGPU fallback | Babylon.js, PlayCanvas | Three.js provides the greatest ecosystem flexibility, robust GLTF/GLB loading, skeletal animation blending, custom GLSL shaders, light memory footprint suitable for mobile devices, and seamless modular integration with React components. |
| **Frontend Framework** | **React 19 + Vite + TypeScript** | Vanilla JS, Next.js | High-performance modular architecture, rapid component rendering for HUD, menus, quizzes, teacher dashboard, and strict compile-time type safety. |
| **State Management** | **Zustand** | Redux, Context API | Minimal boilerplate, instantaneous sub-component re-renders outside the 3D render loop, clean persistence middleware, zero overhead on 60 FPS animation loop. |
| **Styling & Theme** | **Tailwind CSS + Lucide Icons** | CSS Modules, MUI | Rapid responsive styling, native support for RTL/LTR layout transitions (`dir="rtl"` vs `dir="ltr"`), glassmorphism holographic styling for the HUD. |
| **Audio Engine** | **Web Audio API Procedural Synth + Spatial Audio Manager** | Howler.js | Zero network latency, 100% offline self-contained operation without requiring multi-megabyte sound downloads, procedural synthesizers for wind, footsteps, portal resonance, fanfares, UI chimes, and optional high-quality audio clip playback. |
| **Database & Auth** | **Firebase v11 (Firestore, Auth, Storage) + Offline Mode** | Supabase, LocalStorage only | Industry standard cloud persistence, real-time reactive listeners (`onSnapshot`) for the Teacher Dashboard, robust Firestore offline cache, custom student code authentication. |
| **Local Offline Storage** | **IndexedDB (via idb / LocalForage)** | WebSQL, raw LocalStorage | Handles structured binary assets, offline transaction queues, local progress snapshots, and survives browser storage pressure without 5MB limits. |
| **Reporting & Export** | **jsPDF + SheetJS (XLSX)** | Server-side PDF generators | Client-side export ensures zero-server dependency for generating student performance reports, exam certificates, and teacher analytics. |
| **PWA & Caching** | **Vite PWA Plugin (Workbox)** | Manual Service Worker | Automated asset caching, app shell offline caching, and cross-platform installability on Windows, Android, macOS, and iOS. |

---

## 2.2 Subsystem Architectural Diagram

```mermaid
flowchart TD
    subgraph Client["Client Application (PWA / Browser)"]
        UI["React 19 HUD & Overlays (RTL/LTR)"]
        Canvas["Three.js 3D Viewport"]
        
        subgraph GameEngine["Core Game Engine"]
            Loop["60 FPS Game Loop (RAF)"]
            World["Connected Open World Manager (UX & UI Regions)"]
            CharController["Humanoid Character Controller & Animations"]
            CamSystem["Dual Camera System (1st & 3rd Person)"]
            PortalSystem["Dynamic Portal Controller (Rotating Rings & VFX)"]
            WeatherSystem["Day/Night & Dynamic Weather Engine"]
            AudioEngine["Web Audio API Spatial Sound Engine"]
            CollisionSystem["Spatial Hash / Raycast Collision Manager"]
        end

        subgraph CoreStores["Zustand Modular State Stores"]
            AuthStore["Auth & Session Store (Access Code)"]
            PlayerStore["Player Stats, Inventory & Customization"]
            EduStore["10 Stages, Assessments & Comprehensive Exams"]
            EconomyStore["Currency, Shop & Loot Tables"]
            SyncStore["Offline IndexedDB & Sync Queue"]
            SettingsStore["Audio, Graphics, Language, Controls"]
        end
    end

    subgraph Backend["Cloud & Persistence Infrastructure"]
        Firestore["Cloud Firestore (Real-Time Database)"]
        FirebaseAuth["Firebase Auth (Custom Token / Anonymous)"]
        FirestoreRules["Strict Firestore Security Rules"]
        IndexedDBCache["IndexedDB Local Mirror (Offline First)"]
    end

    subgraph TeacherPortal["Teacher Command Dashboard"]
        TeacherUI["Teacher Analytics & Student Monitor"]
        LiveFeed["Real-Time Student Telemetry Listener"]
        ExamAdmin["Question Bank & Exam Configuration"]
        ExportEngine["PDF & Excel Export Engine"]
    end

    Canvas --> Loop
    Loop --> World
    Loop --> CharController
    Loop --> CamSystem
    Loop --> PortalSystem
    Loop --> WeatherSystem
    Loop --> AudioEngine
    Loop --> CollisionSystem

    CharController <--> PlayerStore
    World <--> EduStore
    UI <--> CoreStores

    SyncStore <--> IndexedDBCache
    SyncStore <--> Firestore
    Firestore <--> FirestoreRules
    Firestore <--> LiveFeed
    LiveFeed --> TeacherUI
    ExamAdmin <--> Firestore
    TeacherUI --> ExportEngine
```

---

## 2.3 Modular Architecture & Directory Separation

The codebase strictly enforces the separation of concerns:

1. **`src/engine/`**: 
   - `Engine.ts`: Master game loop (RequestAnimationFrame), WebGL2 renderer initialization, resize handlers, dynamic resolution scaler.
   - `WorldManager.ts`: Procedural and GLTF-loaded terrain, chunks, road networks, UX natural zone, UI futuristic zone, enterable interior buildings.
   - `CharacterController.ts`: Kinematic character physics, movement velocity, jumping, turning, idle/walk/run/action animation blending.
   - `CameraController.ts`: Smooth spherical lerp follow, 1st/3rd person toggle, collision raycast push-in.
   - `PortalManager.ts`: Twin circular portals with multi-layer rotating metallic rings, pulsing energy core shaders, proximity trigger detection.
   - `WeatherManager.ts`: 24-hour sun/moon orbital lighting, skybox gradient transitions, procedural cloud, fog, and rain particle systems.
   - `CollisionManager.ts`: Spatial partitioning grid, axis-aligned bounding boxes (AABB), and terrain heightfield sampling.
   - `AudioManager.ts`: Web Audio API procedural synthesizers + buffer audio pool with master, ambient, sfx, and ui volume controls.

2. **`src/education/`**:
   - `curriculum/`: Complete accurate pedagogical content for 5 UX stages and 5 UI stages, tailored for 13–16 year olds.
   - `questions/`: Structured Question Bank containing over 250 verified educational questions with hints and detailed explanations.
   - `StageRunner.ts`: Orchestrates the 7-step stage flow (Story -> Objectives -> Lesson -> Interactive Demo -> 20-Q Assessment -> Results -> Progression).
   - `ExamEngine.ts`: Runs UX Comprehensive Exam (30 Qs), UI Comprehensive Exam (30 Qs), Final Master Exam (60 Qs), and Practice Exams.
   - `RemediationController.ts`: Diagnostic analysis of failed exam topics, routing to 3D Remediation Hall with virtual teacher.

3. **`src/stores/`**:
   - `usePlayerStore.ts`: Coordinates character customization (skin, hair, face, clothes, accessories), coordinates in-world, gender.
   - `useEduStore.ts`: Tracks UX & UI independent stage progression, assessment answers, exam scores, retake attempts.
   - `useEconomyStore.ts`: Manages Coins, Gems, Keys, inventory items, shop catalog, purchased 50/50 assistance, and anti-replay reward validation.
   - `useSyncStore.ts`: Detects online/offline status, writes to IndexedDB, flushes sync queue to Firebase Firestore upon reconnection.
   - `useSettingsStore.ts`: Manages language (`en` / `ar`), direction (`ltr` / `rtl`), quality level (`low`, `medium`, `high`, `auto`), sound volumes.

4. **`src/components/`**:
   - `hud/`: Holographic UI overlay, compass, objective tracker, currency meters, interaction indicator.
   - `map/`: Interactive 2D/3D map with radar zoom, landmarks, portal markers, player tracking.
   - `menu/`: Pause and navigation menu (Profile, Map, UX Path, UI Path, Inventory, Shop, Leaderboards, Settings).
   - `dialogs/`: Stage missions, educational explanations, assessment quiz interface, interactive mini-tools.
   - `teacher/`: Protected administrative dashboard with live telemetry table, metrics charts, question bank editor, exam settings, PDF/Excel export.
   - `customizer/`: Character customization studio with 3D model rotation, skin/hair/body sliders, and clothing selectors.

