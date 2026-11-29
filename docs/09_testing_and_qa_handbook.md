# 9. Comprehensive Testing and Quality Assurance Handbook

## 1. Testing Strategy and Scope
Quality Assurance covers eight core system pillars:
1. **Character & Customization Pipeline**: Rigs, skinning, morphs, modular clothing fit, animation state machine blending.
2. **3D World & Rendering Pipeline**: Terrain chunks, shaders (water, portals, neon), dynamic day/night, particle systems, frustum culling.
3. **Controls & Input**: WASD keyboard + mouse pointer lock on desktop; multi-touch virtual joystick on mobile.
4. **Pedagogical Assessment Engine**: 10 stages x 20 questions, hint delivery, immediate feedback, 70% gating, retake flow.
5. **Comprehensive Exams & Remediation**: UX exam (30 Qs), UI exam (30 Qs), Final exam (60 Qs), practice modes, 3D remediation hall routing.
6. **Economy & Anti-Cheat**: Monotonic ranking points, replay reward prevention, shop transactions, chest loot distribution.
7. **Firebase & Offline Persistence**: Firestore security rule compliance, IndexedDB cache updates, seamless network reconnection sync.
8. **Teacher Command System**: Live student telemetry updates, question bank CRUD, exam reconfiguration, PDF/Excel export.

---

## 2. Validation Test Matrix

| Test Suite | Test Case | Expected Behavior | Verification Method |
|:---|:---|:---|:---|
| **CHAR-01** | Male/Female Model Initialization | Humanoid models spawn at (0, 0, 0) with standard explorer outfit | Visual viewport inspect |
| **CHAR-02** | Customization Persistence | Skin tone, hair, clothing selections survive page reload and Firestore sync | LocalStorage & Firestore verify |
| **CHAR-03** | Animation Transition Blend | Seamless cross-fade from Idle -> Walk -> Run -> Jump without popping | Three.js `AnimationAction.crossFadeTo` check |
| **WORLD-01**| UX & UI Region Connectivity | Player can traverse freely between natural UX region and futuristic UI region | Kinematic collision boundaries test |
| **WORLD-02**| Portal Activation Sequence | Rings spin, energy core pulses, particles emit when within 8 meters | Proximity trigger distance test |
| **WORLD-03**| Dynamic Day/Night & Weather | Sun rotates 360°, directional shadow updates, rain particle toggle | Lighting & post-processing check |
| **INPUT-01**| Desktop Controls | WASD moves, Space jumps, Shift sprints, E interacts, C switches camera | Keyboard event simulation |
| **INPUT-02**| Mobile Virtual Touch Joystick | Touch drag calculates normalized directional vector smoothly | Touch event dispatcher |
| **EDU-01**  | Stage Progression Gating | Stage 2 remains locked until Stage 1 assessment score >= 70% | State assertion test |
| **EDU-02**  | Assessment Randomization | 20 questions drawn from stage bank with randomized order & options | Statistical frequency check |
| **EDU-03**  | Instant Feedback & Hint | Selecting answer displays explanation; hint button reveals educational hint | UI state inspection |
| **EXAM-01** | UX/UI Exam Unlock | UX Exam unlocks only after completing UX Stages 1–5 | Educational store guard test |
| **EXAM-02** | Final Master Exam Unlock | Final Exam unlocks only after completing both UX & UI exams | Dual path completion check |
| **ECON-01** | Anti-Replay Coin Exploit | Replaying completed stage awards practice feedback but 0 bonus coins | Wallet transaction log check |
| **ECON-02** | Leaderboard Point Integrity | Buying 50/50 hint or shop clothes does NOT reduce leaderboard points | Wallet balance invariant check |
| **SYNC-01** | Offline Mode Simulation | Game functions completely when `navigator.onLine == false` | DevTools offline mode test |
| **SYNC-02** | Reconnection Synchronization | Queued local changes commit to Firestore once network recovers | Firestore document snapshot diff |
| **TEACH-01**| Real-Time Telemetry | Teacher table reflects student location and active stage within 2 seconds | Multi-client broadcast test |
| **TEACH-02**| Export Integrity | Downloaded PDF and Excel spreadsheets contain accurate student metrics | File format parsing & checksum |

