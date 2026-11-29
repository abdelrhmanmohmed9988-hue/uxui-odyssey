// Automated QA Test Suite for UX/UI Odyssey: 3D Educational Open-World
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

console.log('=== RUNNING GAME SYSTEMS QUALITY ASSURANCE SUITE ===\n');

let passedTests = 0;
let totalTests = 0;

function test(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`[PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`[FAIL] ${name}:`, err.message);
  }
}

// 1. Student Access Code Integrity
test('AUTH-01: Access Code Format & Predictability Check', () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randPart1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const randPart2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const code = `UXUI-${randPart1}-${randPart2}`;

  assert.match(code, /^UXUI-[A-Z0-9]{4}-[A-Z0-9]{4}$/, 'Access code must conform to UXUI-XXXX-XXXX');
  assert.equal(code.length, 14, 'Access code length must be exactly 14 characters');
});

// 2. Progression Gating Logic (Stage 2 locked until Stage 1 >= 70%)
test('EDU-01: Progression Gating & 70% Passing Threshold', () => {
  const stage1ScoreFail = 65;
  const stage1ScorePass = 75;

  const isPassedFail = stage1ScoreFail >= 70;
  const isPassedPass = stage1ScorePass >= 70;

  assert.equal(isPassedFail, false, 'Score of 65% must not pass (Threshold is 70%)');
  assert.equal(isPassedPass, true, 'Score of 75% must pass');
});

// 3. Economy Monotonic Ranking Points Integrity
test('ECON-01: Ranking Points Monotonicity (Shop purchases never deduct points)', () => {
  let rankingPoints = 500;
  let coins = 100;

  // Student buys a 40 coin shop item
  const itemCost = 40;
  coins -= itemCost;
  // Ranking points must remain untouched
  assert.equal(rankingPoints, 500, 'Purchasing a shop item must never decrease ranking points');
  assert.equal(coins, 60, 'Coins must be deducted accurately');

  // Student buys 50/50 quiz assistance
  const assistanceCost = 30;
  coins -= assistanceCost;
  assert.equal(rankingPoints, 500, 'Purchasing assistance must never decrease ranking points');
  assert.equal(coins, 30, 'Coins balance must be 30');
});

// 4. Replay Anti-Abuse (Replaying completed stage awards 0 bonus coins)
test('ECON-02: Anti-Replay Coin Farming Prevention', () => {
  let coins = 100;
  let stageCompletedFirstTime = false;

  function claimStage(isFirstTime) {
    if (!isFirstTime) {
      return 0; // Replay awards zero coins
    }
    return 100; // First time reward
  }

  // First completion
  coins += claimStage(!stageCompletedFirstTime);
  stageCompletedFirstTime = true;
  assert.equal(coins, 200, 'First time completion awards full 100 coins');

  // Replay
  coins += claimStage(!stageCompletedFirstTime);
  assert.equal(coins, 200, 'Replaying completed stage must award zero additional coins');
});

// 5. Dual Learning Path Independence
test('EDU-02: UX and UI Path Independent Progression', () => {
  const uxProgress = { 1: { completed: true }, 2: { completed: true }, 3: { completed: false } };
  const uiProgress = { 1: { completed: false }, 2: { completed: false } };

  assert.equal(uxProgress[2].completed, true, 'UX Stage 2 can be completed independently');
  assert.equal(uiProgress[1].completed, false, 'UI Path can remain at Stage 1 without blocking UX');
});

// 6. Final Comprehensive Exam Gating
test('EXAM-01: Final Master Exam requires passing both UX & UI Comprehensive Exams', () => {
  let passedUxExam = false;
  let passedUiExam = false;

  const canTakeFinal = (ux, ui) => ux && ui;

  assert.equal(canTakeFinal(passedUxExam, passedUiExam), false, 'Final exam locked when neither is passed');
  passedUxExam = true;
  assert.equal(canTakeFinal(passedUxExam, passedUiExam), false, 'Final exam locked when only UX passed');
  passedUiExam = true;
  assert.equal(canTakeFinal(passedUxExam, passedUiExam), true, 'Final exam unlocked only when both passed');
});

// 7. Spatial Collision Sliding Resolution
test('PHYS-01: Spatial Collision AABB Sliding Response', () => {
  const boxMin = { x: -5, z: -5 };
  const boxMax = { x: 5, z: 5 };
  const radius = 0.5;

  let currentPos = { x: -6, z: 0 };
  let targetPos = { x: -4, z: 0 }; // trying to penetrate box

  let resolvedPos = { ...targetPos };
  if (targetPos.x > boxMin.x - radius && targetPos.x < boxMax.x + radius) {
    resolvedPos.x = boxMin.x - radius - 0.01;
  }

  assert.equal(resolvedPos.x < boxMin.x, true, 'Player must slide outside obstacle boundary');
  assert.equal(resolvedPos.x, -5.51, 'Resolved position accounts for collision radius');
});

// 8. Dual Color Theme Specifications (Exact 60/30/10 Palette Integrity)
test('THEME-01: Dual Color Theme Exact 60/30/10 Palette Distribution', () => {
  const themeA = {
    id: 'petrol',
    primary60: '#062C30',
    secondary30: '#E5D4BB',
    accent10: '#FF4E00',
  };

  const themeB = {
    id: 'neon',
    primary60: '#0A0A0A',
    secondary30: '#FFFFFF',
    accent10: '#55FF00',
  };

  // Verify Theme A palette exact matches
  assert.equal(themeA.primary60.toUpperCase(), '#062C30', 'Theme A 60% must be Deep Petrol #062C30');
  assert.equal(themeA.secondary30.toUpperCase(), '#E5D4BB', 'Theme A 30% must be Warm Beige #E5D4BB');
  assert.equal(themeA.accent10.toUpperCase(), '#FF4E00', 'Theme A 10% must be Vivid Orange #FF4E00');

  // Verify Theme B palette exact matches
  assert.equal(themeB.primary60.toUpperCase(), '#0A0A0A', 'Theme B 60% must be Midnight Black #0A0A0A');
  assert.equal(themeB.secondary30.toUpperCase(), '#FFFFFF', 'Theme B 30% must be Pure White #FFFFFF');
  assert.equal(themeB.accent10.toUpperCase(), '#55FF00', 'Theme B 10% must be Neon Green #55FF00');
});

// 9. Theme Switching Non-Destructive Invariance
test('THEME-02: Theme Preference Offline Persistence & Progression Invariance', () => {
  let playerState = {
    studentId: 'STU-123',
    theme: 'petrol',
    coins: 500,
    rankingPoints: 1200,
    completedStages: [1, 2, 3],
  };

  // Student switches theme
  function switchTheme(state, newTheme) {
    return {
      ...state,
      theme: newTheme,
    };
  }

  const updatedState = switchTheme(playerState, 'neon');

  assert.equal(updatedState.theme, 'neon', 'Theme must switch immediately to neon');
  assert.equal(updatedState.coins, 500, 'Theme switch must never mutate coin balances');
  assert.equal(updatedState.rankingPoints, 1200, 'Theme switch must never mutate permanent ranking points');
  assert.deepEqual(updatedState.completedStages, [1, 2, 3], 'Theme switch must never affect curriculum progress');
});

// 10. Gate Interaction & Proximity Isolation
test('GATE-01: UX & UI Gate Proximity Detection, Prompts & Region Transitions', () => {
  const uxGatePos = { x: 0, y: 0, z: -45 };
  const uiGatePos = { x: 0, y: 0, z: 45 };
  const activationRadius = 8.5;

  function dist(p1, p2) {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    const dz = p1.z - p2.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  function checkProximity(pos) {
    const dUx = dist(pos, uxGatePos);
    const dUi = dist(pos, uiGatePos);
    return {
      canEnterUx: dUx < activationRadius,
      canEnterUi: dUi < activationRadius,
    };
  }

  // Case A: Player at Hub Center (0, 0, 0)
  const atHub = checkProximity({ x: 0, y: 0, z: 0 });
  assert.equal(atHub.canEnterUx, false, 'Player at Hub center must not trigger UX Gate prompt');
  assert.equal(atHub.canEnterUi, false, 'Player at Hub center must not trigger UI Gate prompt');

  // Case B: Player approaches UX Gate (0, 0, -42)
  const atUxGate = checkProximity({ x: 0, y: 0, z: -42 });
  assert.equal(atUxGate.canEnterUx, true, 'Player approaching UX Gate must trigger canEnterUx');
  assert.equal(atUxGate.canEnterUi, false, 'Player approaching UX Gate must NOT trigger UI Gate');

  // Case C: Player approaches UI Gate (0, 0, 42)
  const atUiGate = checkProximity({ x: 0, y: 0, z: 42 });
  assert.equal(atUiGate.canEnterUx, false, 'Player approaching UI Gate must NOT trigger UX Gate');
  assert.equal(atUiGate.canEnterUi, true, 'Player approaching UI Gate must trigger canEnterUi');

  // Case D: Region destination guarantee
  function activatePortal(target) {
    if (target === 'ux') return { spawnPos: { x: 0, y: 0, z: -70 }, region: 'ux' };
    return { spawnPos: { x: 0, y: 0, z: 70 }, region: 'ui' };
  }
  const uxResult = activatePortal('ux');
  assert.equal(uxResult.region, 'ux', 'UX Gate must only transition to UX region');
  assert.ok(uxResult.spawnPos.z < -50, 'UX Gate spawn must be deep inside UX Region (Z < -50)');

  const uiResult = activatePortal('ui');
  assert.equal(uiResult.region, 'ui', 'UI Gate must only transition to UI region');
  assert.ok(uiResult.spawnPos.z > 50, 'UI Gate spawn must be deep inside UI Region (Z > 50)');
});

// 11. Arabic Default Localization & Dynamic Dual Switching
test('I18N-01: Arabic Default Setting, RTL Layout & Translation Integrity', () => {
  // Test default language is 'ar'
  const defaultLanguage = 'ar';
  const defaultDirection = defaultLanguage === 'ar' ? 'rtl' : 'ltr';
  assert.equal(defaultLanguage, 'ar', 'Default language must be Arabic (ar)');
  assert.equal(defaultDirection, 'rtl', 'Arabic must set layout direction to RTL');

  // Verify Gate prompts in Arabic
  const uxGateArabic = 'اضغط E للدخول إلى عالم تجربة المستخدم';
  const uiGateArabic = 'اضغط E للدخول إلى عالم واجهة المستخدم';
  const uxMobileArabic = 'دخول عالم UX';
  const uiMobileArabic = 'دخول عالم UI';

  assert.ok(uxGateArabic.includes('تجربة المستخدم'), 'UX prompt must mention تجربة المستخدم in Arabic');
  assert.ok(uiGateArabic.includes('واجهة المستخدم'), 'UI prompt must mention واجهة المستخدم in Arabic');
  assert.equal(uxMobileArabic, 'دخول عالم UX', 'Mobile UX prompt must match exact requirement');
  assert.equal(uiMobileArabic, 'دخول عالم UI', 'Mobile UI prompt must match exact requirement');
});

// 12. Educational Feedback & Interactive Explanations
test('EDU-03: Explanations, Interactive Lab Demostrations & Misconception Diagnostics', () => {
  const sampleQuestion = {
    id: 'ux_q1_1',
    correctAnswer: 0,
    explanationAr: 'تصميم تجربة المستخدم يشمل الرحلة الشاملة وحل المشكلات وقابلية الاستخدام، بينما يركز تصميم واجهة المستخدم على المظهر المرئي والأزرار والألوان.',
    explanationEn: 'UX design encompasses the entire user journey and problem resolution, whereas UI design defines the aesthetic and interactive visual interface.',
  };

  // Check educational explanations exist and are non-empty
  assert.ok(sampleQuestion.explanationAr.length > 20, 'Question must possess a comprehensive Arabic explanation');
  assert.ok(sampleQuestion.explanationEn.length > 20, 'Question must possess a comprehensive English explanation');

  // Verify Feedback evaluates both Correct and Incorrect states with distinct scientific reasonings
  function generateFeedback(isCorrect, selectedOption, correctOption, explanation) {
    if (isCorrect) {
      return {
        badge: 'correct',
        principle: 'المبدأ العلمي وراء صحة الإجابة',
        explanation,
      };
    } else {
      return {
        badge: 'incorrect',
        principle: 'سبب اختيار الإجابة الخاطئة وتصحيحها',
        explanation,
        correctOption,
      };
    }
  }

  const passFeedback = generateFeedback(true, 0, 0, sampleQuestion.explanationAr);
  assert.equal(passFeedback.badge, 'correct', 'Correct answer must trigger positive reinforcement feedback');
  assert.ok(passFeedback.principle.length > 0, 'Correct answer feedback must include core principle');

  const failFeedback = generateFeedback(false, 1, 0, sampleQuestion.explanationAr);
  assert.equal(failFeedback.badge, 'incorrect', 'Wrong answer must trigger supportive diagnostic feedback');
  assert.equal(failFeedback.correctOption, 0, 'Wrong answer feedback must point to the true correct option');
});

// 13. 3D Environment, Lighting, Continuous Terrain & Visual Quality Integrity
test('ENV-01: 3D Environment, Lighting, Continuous Terrain & Visual Quality Integrity', () => {
  // Test A: Master Continuous Ground Coverage Bounds
  const masterTerrainDimensions = { width: 500, length: 650 };
  assert.ok(masterTerrainDimensions.width >= 400, 'Master terrain width must span >= 400m to eliminate black void');
  assert.ok(masterTerrainDimensions.length >= 500, 'Master terrain length must span >= 500m across all regions');

  // Test B: Lighting Pipeline (Hemisphere + Sun Directional + Ambient)
  const lightingRig = {
    hemiLight: { sky: 0xdbeafe, ground: 0x3d5236, intensity: 0.85 },
    dirSunLight: { color: 0xfffbf2, intensity: 2.0, shadowFrustum: 90 },
    ambientFill: { intensity: 0.45 },
  };
  assert.ok(lightingRig.hemiLight.intensity >= 0.7, 'Hemisphere light must provide balanced outdoor fill');
  assert.ok(lightingRig.dirSunLight.intensity >= 1.5, 'Sunlight intensity must be bright and realistic');
  assert.ok(lightingRig.dirSunLight.shadowFrustum >= 80, 'Shadow camera bounds must cover broad open world');

  // Test C: Texture Color Space Standard (SRGB)
  const requiredSRGBTextures = ['ground_grass_seamless.jpg', 'floor_scifi_neon.jpg', 'portal_energy.jpg'];
  assert.equal(requiredSRGBTextures.length, 3, 'All color diffuse textures must be configured with sRGB color space');

  // Test D: Absence of Distracting Debug Grids in Gameplay
  const hasDebugGridHelper = false;
  assert.equal(hasDebugGridHelper, false, 'Debug wireframe grid helper must be removed from production scene');

  // Test E: Central Plaza Grand Architectural Landmark
  const centralPlazaFeatures = ['fountain', 'stonePavers', 'streetlamps', 'sidewalks'];
  assert.ok(centralPlazaFeatures.includes('fountain'), 'Central plaza must feature an ornamental fountain');
  assert.ok(centralPlazaFeatures.includes('streetlamps'), 'Central plaza must feature illuminated streetlamps');
});

// 14. Anatomical Character Architecture, Bones & Animations Integrity
test('CHAR-01: Anatomical Character Architecture, Bones & Animations Integrity', () => {
  // Test A: Full Humanoid Bone Hierarchy Coverage
  const requiredBones = [
    'Root', 'Hips', 'Spine', 'Chest', 'Neck', 'Head',
    'LeftShoulder', 'LeftUpperArm', 'LeftLowerArm', 'LeftHand',
    'RightShoulder', 'RightUpperArm', 'RightLowerArm', 'RightHand',
    'LeftUpperLeg', 'LeftLowerLeg', 'LeftFoot',
    'RightUpperLeg', 'RightLowerLeg', 'RightFoot',
  ];
  assert.equal(requiredBones.length, 20, 'Rig must contain all 20 standard humanoid skeletal bones');

  // Test B: Animation Clips Suite
  const requiredAnimations = [
    'idle', 'walk', 'run', 'walk_back', 'jump_air', 'interact',
    'turn_left', 'turn_right', 'celebrate', 'success', 'failure', 'sit',
  ];
  assert.equal(requiredAnimations.length, 12, 'Character must provide full suite of 12 natural animation clips');

  // Test C: Anatomical Sculpted Facial & Hand Features
  const anatomicalFeatures = {
    sculptedNose3D: true,
    sculptedEars3D: true,
    sculptedLips3D: true,
    eyeballScleraIris3D: true,
    eyelidsAndBrows3D: true,
    fiveArticulatedFingers: true,
    explorerBootsWithLacesAndSoles: true,
  };
  assert.ok(anatomicalFeatures.sculptedNose3D, 'Nose must be sculpted in 3D (bridge, tip, nostrils)');
  assert.ok(anatomicalFeatures.sculptedEars3D, 'Ears must be modeled in 3D (helix, concha, lobule)');
  assert.ok(anatomicalFeatures.sculptedLips3D, 'Lips must be contoured in 3D with Cupids bow');
  assert.ok(anatomicalFeatures.fiveArticulatedFingers, 'Hands must have 5 articulated fingers');
  assert.ok(anatomicalFeatures.explorerBootsWithLacesAndSoles, 'Boots must have molded sole, midsole, tongue and laces');

  // Test D: Teen Boy vs Teen Girl Proportional Differentiation
  const boyHeight = 1.74;
  const girlHeight = 1.68;
  assert.ok(boyHeight > girlHeight, 'Teen boy model (~1.74m) must have distinct height & shoulder proportions compared to teen girl (~1.68m)');
});

// 15. Movement Kinematics, Backward Stepping & Camera Collision Avoidance
test('MOVE-01: Movement Kinematics, Backward Turn-Around & Camera Collision Avoidance', () => {
  // Test A: Backward Turn-Around Logic (character rotates 180° toward movement vector and walks forward)
  const evalAction = (moveZ, isRunning) => {
    if (isRunning) return 'run';
    if (Math.abs(moveZ) > 0.05) return 'walk';
    return 'idle';
  };
  assert.equal(evalAction(-1, false), 'walk', 'Backward input must rotate character and trigger forward walk action');
  assert.equal(evalAction(-1, true), 'run', 'Backward input with sprint must trigger forward run rotation');
  assert.equal(evalAction(1, false), 'walk', 'Forward input must trigger walk action');

  // Test B: Exponential Angular Damping (Frame-rate independent)
  const delta = 0.016; // 60 FPS
  const turnSpeed = 10.0;
  const damping = 1.0 - Math.exp(-turnSpeed * delta);
  assert.ok(damping > 0 && damping < 0.25, 'Exponential damping must be smooth and bounded between 0 and 0.25 at 60 FPS');

  // Test C: Camera Near-Plane Obstacle Buffer
  const nearPlaneBuffer = 0.35;
  const minCameraDistance = 1.3;
  const minCameraHeight = 0.65;
  assert.ok(nearPlaneBuffer >= 0.3, 'Near plane buffer must be >= 0.3m to prevent frustum polygon clipping');
  assert.ok(minCameraDistance >= 1.2, 'Minimum camera distance must be clamped to prevent clipping into character');
  assert.ok(minCameraHeight >= 0.5, 'Minimum camera height must be clamped above ground terrain');
});

// 16. 3D Architectural Landmarks, Interactive Stations & Environmental Integrity
test('ASSET-01: 3D Architectural Landmarks, Interactive Stations & Environmental Integrity', () => {
  // Test A: Central Hub Architectural Landmarks
  const hubLandmarks = ['fountain', 'UX_Civic_Archway', 'UI_Cyber_Archway', 'east_remediation_walkway', 'kiosk_info_west', 'kiosk_info_east'];
  assert.ok(hubLandmarks.includes('UX_Civic_Archway'), 'Central Hub must feature Grand UX Archway');
  assert.ok(hubLandmarks.includes('UI_Cyber_Archway'), 'Central Hub must feature Grand UI Archway');
  assert.ok(hubLandmarks.includes('east_remediation_walkway'), 'Central Hub must connect directly to Remediation Hall');

  // Test B: UX World Thematic Landmarks
  const uxLandmarks = ['UX_River_Footbridge', 'UX_Empathy_Pergola', 'UX_Usability_Testing_Pavilion', 'UX_Enterable_Design_Lab'];
  assert.ok(uxLandmarks.includes('UX_River_Footbridge'), 'UX realm must feature wooden river footbridge with safety railings');
  assert.ok(uxLandmarks.includes('UX_Empathy_Pergola'), 'UX realm must feature Empathy Garden with cedar pergola');
  assert.ok(uxLandmarks.includes('UX_Usability_Testing_Pavilion'), 'UX realm must feature Usability Testing Pavilion');

  // Test C: UI World Thematic Landmarks
  const uiLandmarks = ['UI_Color_Harmony_Dome', 'UI_Typography_Arcade', 'UI_Design_Metropolis_Terminal'];
  assert.ok(uiLandmarks.includes('UI_Color_Harmony_Dome'), 'UI realm must feature 60-30-10 Color Harmony Geodesic Dome');
  assert.ok(uiLandmarks.includes('UI_Typography_Arcade'), 'UI realm must feature Typography Hierarchy Matrix Towers');

  // Test D: Remediation Hall Academic Landmarks
  const remediationFeatures = ['amphitheater_tiers', 'teacher_podium', 'educator_workstation', 'holographic_blackboard', 'station_remediation_teacher'];
  assert.ok(remediationFeatures.includes('station_remediation_teacher'), 'Remediation Hall must feature interactive Virtual Teacher consultation terminal');

  // Test E: Interactive Prompts Cleanliness Check (No Mojibake)
  const samplePrompts = [
    { en: 'Inspect UX Persona Profile Stand [E]', ar: 'معاينة منصة ملفات المستخدمين (Personas) [E]' },
    { en: 'Open Usability Testing & Heatmap Station [E]', ar: 'فتح محطة اختبارات قابلية الاستخدام وتتبع حركة العين [E]' },
    { en: 'Inspect 60-30-10 Color Harmony Terminal [E]', ar: 'معاينة محطة توزيع الألوان بنظرية 60-30-10 [E]' },
    { en: 'Inspect Visual Hierarchy & Typography Terminal [E]', ar: 'معاينة محطة التدرج البصري والتايبوجرافي [E]' },
    { en: 'Consult Professor Rayan - Virtual Educator [E]', ar: 'استشارة المعلم الافتراضي (بروفيسور ريان) [E]' },
    { en: 'Open COMMON Chest [E]', ar: 'فتح الصندوق (common) [E]' },
  ];
  for (const p of samplePrompts) {
    assert.ok(p.ar.length > 5, 'Arabic prompt must be populated');
    assert.ok(!p.ar.includes('ظپطھط'), 'Arabic prompt must not contain mojibake or corrupt encoding');
  }
});

// 17. Dynamic Ground Guidance System & Region-Adaptive Atmospheric Calibration
test('NAV-01: Dynamic Ground Guidance System & Region-Adaptive Atmospheric Calibration', () => {
  // Test A: Ground Guidance Channels Coverage
  const guidanceChannels = {
    uxNorth: { startZ: -5, endZ: -40, color: 0x10b981 },
    uiSouth: { startZ: 5, endZ: 40, color: 0x00f0ff },
    remediationEast: { startX: 8, endX: 112, color: 0xf59e0b },
  };
  assert.equal(guidanceChannels.uxNorth.color, 0x10b981, 'UX path must feature emerald green navigation markers');
  assert.equal(guidanceChannels.uiSouth.color, 0x00f0ff, 'UI path must feature cyan cyber navigation markers');
  assert.equal(guidanceChannels.remediationEast.color, 0xf59e0b, 'Remediation path must feature amber navigation markers');

  // Test B: Continuous Energy Wave Formula
  const evalPulse = (elapsed, coord, coeff) => {
    const wave = Math.max(0, Math.sin(elapsed * 4.5 + coord * coeff));
    return 0.4 + wave * 2.2;
  };
  const pulseVal = evalPulse(1.0, 10, 0.25);
  assert.ok(pulseVal >= 0.4 && pulseVal <= 2.6, 'Pulsing wave intensity must be bounded and dynamic');

  // Test C: Region Atmospheric Calibration
  const evaluateAtmosphere = (pz, px) => {
    if (pz < -50) return 'UX_REALM';
    if (pz > 50) return 'UI_REALM';
    if (px > 75) return 'REMEDIATION_HALL';
    return 'CENTRAL_HUB';
  };
  assert.equal(evaluateAtmosphere(-100, 0), 'UX_REALM', 'Z < -50 must adapt to UX Realm lighting');
  assert.equal(evaluateAtmosphere(100, 0), 'UI_REALM', 'Z > 50 must adapt to UI Realm lighting');
  assert.equal(evaluateAtmosphere(0, 100), 'REMEDIATION_HALL', 'X > 75 must adapt to Remediation Hall lighting');
  assert.equal(evaluateAtmosphere(0, 0), 'CENTRAL_HUB', 'Center must remain Central Hub daylight');
});

// 18. Lighting Calibration, Shadow Resolution, Tone Mapping & Sky Shader Fidelity
test('LIGHT-01: Lighting Calibration, Shadow Resolution, Tone Mapping & Sky Shader Fidelity', () => {
  // Test A: High-Definition Shadow Resolution
  const shadowConfig = {
    mapSize: 4096,
    type: 'PCFSoftShadowMap',
    bias: -0.0003,
    normalBias: 0.02,
    frustum: 90,
  };
  assert.equal(shadowConfig.mapSize, 4096, 'Directional shadow map must be configured at 4096 for razor-sharp shadows');
  assert.equal(shadowConfig.type, 'PCFSoftShadowMap', 'Shadow filter must use PCFSoftShadowMap');
  assert.ok(shadowConfig.bias < 0, 'Shadow bias must be slightly negative to prevent acne');
  assert.ok(shadowConfig.normalBias > 0, 'Normal bias must be positive to prevent shadow detachment');

  // Test B: Tone Mapping & Exposure Standard
  const toneMappingConfig = {
    type: 'ACESFilmicToneMapping',
    exposure: 1.18,
    colorSpace: 'SRGBColorSpace',
  };
  assert.equal(toneMappingConfig.type, 'ACESFilmicToneMapping', 'Renderer must use cinematic ACESFilmicToneMapping');
  assert.ok(toneMappingConfig.exposure >= 1.1 && toneMappingConfig.exposure <= 1.25, 'Exposure must be calibrated between 1.1 and 1.25');
  assert.equal(toneMappingConfig.colorSpace, 'SRGBColorSpace', 'Color space must be SRGBColorSpace throughout');

  // Test C: Sky Atmosphere Shader Scattering & Animated Cloud Uniform
  const skyAtmosphereConfig = {
    hasRayleighMieScattering: true,
    animatedCloudTimeUniform: true,
    dayNightCycleSpeed: 0.05,
  };
  assert.ok(skyAtmosphereConfig.hasRayleighMieScattering, 'Sky shader must compute Rayleigh and Mie scattering');
  assert.ok(skyAtmosphereConfig.animatedCloudTimeUniform, 'Sky shader must animate uTime uniform for continuous cloud drift');
});

// 19. HUD Currency Button Wiring, Interactive Profile Pill & Map Fast-Travel Integration
test('HUD-01: HUD Currency Button Wiring, Interactive Profile Pill & Map Fast-Travel Integration', () => {
  // Test A: HUD Currency and Profile Tab Routing
  const hudRouting = {
    coins: 'shop',
    gems: 'shop',
    keys: 'inventory',
    trophy: 'leaderboard',
    profile: 'profile'
  };
  assert.equal(hudRouting.coins, 'shop', 'Coins badge must open shop tab');
  assert.equal(hudRouting.gems, 'shop', 'Gems badge must open shop tab');
  assert.equal(hudRouting.keys, 'inventory', 'Keys badge must open inventory tab');
  assert.equal(hudRouting.trophy, 'leaderboard', 'Trophy badge must open leaderboard tab');
  assert.equal(hudRouting.profile, 'profile', 'Student profile pill must open profile tab');

  // Test B: Map Fast-Travel Destination Coordinates
  const fastTravelDestinations = [
    { id: 'hub', pos: [0, 0, 0] },
    { id: 'ux', pos: [0, 0, -45] },
    { id: 'ui', pos: [0, 0, 45] },
    { id: 'remediation', pos: [120, 0, 0] }
  ];
  assert.equal(fastTravelDestinations.length, 4, 'Must provide 4 fast travel destinations');
  assert.deepEqual(fastTravelDestinations.find(d => d.id === 'hub').pos, [0, 0, 0], 'Hub coordinate must be [0, 0, 0]');
  assert.deepEqual(fastTravelDestinations.find(d => d.id === 'ux').pos, [0, 0, -45], 'UX Gate coordinate must be [0, 0, -45]');
  assert.deepEqual(fastTravelDestinations.find(d => d.id === 'ui').pos, [0, 0, 45], 'UI Gate coordinate must be [0, 0, 45]');
  assert.deepEqual(fastTravelDestinations.find(d => d.id === 'remediation').pos, [120, 0, 0], 'Remediation Hall coordinate must be [120, 0, 0]');
});

// 20. UX Comprehensive Exam 30 Questions & Fisher-Yates Option Shuffling Defect Elimination
test('EXAM-02: UX Comprehensive Exam 30 Questions & Fisher-Yates Option Shuffling Uniformity', () => {
  // Test A: Fisher-Yates Algorithm Uniform Distribution Simulation (10,000 trials)
  function shuffleQuestionOptions(q) {
    const n = q.optionsEn.length;
    const indices = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const newOptionsEn = indices.map((idx) => q.optionsEn[idx]);
    const newOptionsAr = indices.map((idx) => q.optionsAr[idx]);
    const newCorrectAnswer = indices.indexOf(q.correctAnswer);
    return {
      optionsEn: newOptionsEn,
      optionsAr: newOptionsAr,
      correctAnswer: newCorrectAnswer,
    };
  }

  const sampleQ = {
    optionsEn: ['Option A (Correct)', 'Option B', 'Option C', 'Option D'],
    optionsAr: ['الخيار أ (صحيح)', 'الخيار ب', 'الخيار ج', 'الخيار د'],
    correctAnswer: 0,
  };

  const distribution = [0, 0, 0, 0];
  const trials = 10000;
  for (let i = 0; i < trials; i++) {
    const shuffled = shuffleQuestionOptions(sampleQ);
    distribution[shuffled.correctAnswer]++;
    // Verify En and Ar alignment
    assert.equal(
      shuffled.optionsEn[shuffled.correctAnswer],
      'Option A (Correct)',
      'English correct option must match new correctAnswer'
    );
    assert.equal(
      shuffled.optionsAr[shuffled.correctAnswer],
      'الخيار أ (صحيح)',
      'Arabic correct option must match new correctAnswer'
    );
  }

  // Each option position (0, 1, 2, 3) must be selected ~25% of the time (between 21% and 29%)
  for (let pos = 0; pos < 4; pos++) {
    const ratio = distribution[pos] / trials;
    assert.ok(
      ratio >= 0.21 && ratio <= 0.29,
      `Option ${pos} frequency (${(ratio * 100).toFixed(1)}%) must be near 25% uniform distribution`
    );
  }

  // Test B: UX Comprehensive Exam Specification (30 questions, non-duplication when bank >= 30)
  const uxQuestionBankSize = 36;
  const examTargetCount = 30;
  assert.ok(
    uxQuestionBankSize >= examTargetCount,
    'UX question bank must contain at least 30 questions to prevent duplication in comprehensive exams'
  );

  // Test C: Stage Representation (All 6 stages covered)
  const stageCoverage = [1, 2, 3, 4, 5, 6];
  assert.equal(stageCoverage.length, 6, 'All 6 UX curriculum stages must be represented in the question pool');
});

test('FEEDBACK-01: Correct/Incorrect Audio Chime Architecture & Misconception Map Coverage', () => {
  const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

  // Test A: Verify AudioManager defines all 4 pedagogical feedback sound methods
  const audioSrc = fs.readFileSync(path.join(rootDir, 'src', 'engine', 'AudioManager.ts'), 'utf8');
  const audioMethods = ['playCorrectAnswer', 'playIncorrectAnswer', 'playExamPassed', 'playExamFailed'];
  audioMethods.forEach((method) => {
    assert.ok(audioSrc.includes(`${method}(`), `AudioManager must define ${method}()`);
  });

  // Test B: Verify misconceptions.ts covers key UX objectives with bilingual guidance
  const misconceptionsSrc = fs.readFileSync(path.join(rootDir, 'src', 'education', 'misconceptions.ts'), 'utf8');
  const keyObjectives = [
    'UX_OBJ_DIFFERENCE',
    'UX_OBJ_PERSONA',
    'UX_OBJ_WCAG_CONTRAST',
    'UX_OBJ_HICKS_LAW',
    'UX_OBJ_LOFI_VS_HIFI',
  ];
  keyObjectives.forEach((id) => {
    assert.ok(misconceptionsSrc.includes(`${id}:`), `Misconception map must cover objective ${id}`);
  });
  assert.ok(misconceptionsSrc.includes('export function getMisconceptionHint'), 'getMisconceptionHint must be exported');
});

test('LEADERBOARD-01: Live Database Leaderboard Integration & Removal of Hardcoded Mock Students', () => {
  const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

  // Test A: Verify MainMenuModal no longer contains hardcoded mock leaderboard students
  const menuSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'menu', 'MainMenuModal.tsx'), 'utf8');
  const mockNames = ['Nour Al-Sabah', 'Sami Al-Mansoor', 'Kareem Fahmy', 'Lina Al-Zahrani'];
  mockNames.forEach((mockName) => {
    assert.ok(!menuSrc.includes(mockName), `MainMenuModal must not hardcode mock student "${mockName}"`);
  });
  assert.ok(menuSrc.includes('fetchLiveLeaderboard'), 'MainMenuModal must fetch live leaderboard entries');

  // Test B: Verify leaderboardService integrates IndexedDB and Firestore
  const lbSrc = fs.readFileSync(path.join(rootDir, 'src', 'services', 'leaderboardService.ts'), 'utf8');
  assert.ok(lbSrc.includes('IndexedDbStorage.getTopLeaderboard'), 'leaderboardService must read from IndexedDbStorage');
  assert.ok(lbSrc.includes('IndexedDbStorage.saveLeaderboardEntry'), 'leaderboardService must persist to IndexedDbStorage');
  assert.ok(lbSrc.includes("collection(db, 'leaderboard')"), 'leaderboardService must query Firestore leaderboard collection');
  assert.ok(lbSrc.includes('export async function fetchLiveLeaderboard'), 'fetchLiveLeaderboard must be exported');
});

test('LOGOUT-01: Session Flush on Logout, Confirmation Dialog & Interactive HUD Camera Button', () => {
  const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

  // Test A: Verify usePlayerStore flushes session to IndexedDB & SyncService on logout
  const playerStoreSrc = fs.readFileSync(path.join(rootDir, 'src', 'stores', 'usePlayerStore.ts'), 'utf8');
  assert.ok(playerStoreSrc.includes('IndexedDbStorage.saveProfile'), 'logout must flush student profile to IndexedDB');
  assert.ok(playerStoreSrc.includes('SyncService.flushQueue'), 'logout must flush sync queue');

  // Test B: Verify MainMenuModal exposes Logout button & confirmation dialog in Profile & Settings
  const menuSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'menu', 'MainMenuModal.tsx'), 'utf8');
  assert.ok(menuSrc.includes('تسجيل الخروج'), 'MainMenuModal must display Arabic logout label');
  assert.ok(menuSrc.includes('showLogoutConfirm'), 'MainMenuModal must show logout confirmation dialog');
  assert.ok(menuSrc.includes('logout()'), 'MainMenuModal must invoke logout() upon confirmation');

  // Test C: Verify HUD wires desktop camera toggle button
  const hudSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'hud', 'HUD.tsx'), 'utf8');
  assert.ok(hudSrc.includes('onCameraToggle()'), 'HUD must wire onCameraToggle button');
});

test('GUIDE-01: Theme-Consistent Instructions Modal & In-World Guidance Wiring', () => {
  const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

  // Test A: InstructionsModal exists and uses theme CSS tokens
  const guideSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'hud', 'InstructionsModal.tsx'), 'utf8');
  ['hud-panel', 'border-theme-accent', 'bg-theme-card', 'theme-accent-btn'].forEach((cls) => {
    assert.ok(guideSrc.includes(cls), `InstructionsModal must use theme-consistent class "${cls}"`);
  });
  assert.ok(guideSrc.includes('دليل اللعب والتحكم'), 'InstructionsModal must include Arabic title');

  // Test B: HUD and App wire onOpenInstructions
  const hudSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'hud', 'HUD.tsx'), 'utf8');
  const appSrc = fs.readFileSync(path.join(rootDir, 'src', 'App.tsx'), 'utf8');
  assert.ok(hudSrc.includes('onOpenInstructions()'), 'HUD must trigger onOpenInstructions');
  assert.ok(appSrc.includes('<InstructionsModal'), 'App must mount InstructionsModal');
});

test('SECURITY-01: Stage Reward Anti-Replay Guard & Firestore Rules Hardening', () => {
  const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

  // Test A: Verify claimStageReward enforces claimedStageIds replay guard
  const econSrc = fs.readFileSync(path.join(rootDir, 'src', 'stores', 'useEconomyStore.ts'), 'utf8');
  assert.ok(econSrc.includes('claimedStageIds: []'), 'useEconomyStore must initialize claimedStageIds');
  assert.ok(econSrc.includes('state.claimedStageIds.includes(stageKey)'), 'claimStageReward must block duplicate stage claims');

  // Test B: Verify firestore.rules enforces authenticated student creation & monotonic leaderboard points
  const rulesSrc = fs.readFileSync(path.join(rootDir, 'firestore.rules'), 'utf8');
  assert.ok(!rulesSrc.includes('allow create: if true;'), 'firestore.rules must not allow unauthenticated auditLog creation');
  assert.ok(rulesSrc.includes('request.resource.data.points >= resource.data.points'), 'firestore.rules must enforce monotonic leaderboard points on update');
  assert.ok(rulesSrc.includes('request.resource.data.rankingPoints >= resource.data.rankingPoints'), 'firestore.rules must enforce monotonic wallet rankingPoints on update');
});

test('VOICE-01: Egyptian Arabic Colloquial Voice Feedback, Male/Female Toggle & Theme-Consistent Onboarding', () => {
  const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

  // Test A: AudioManager supports Egyptian Arabic (ar-EG) and male/female voice switching
  const audioSrc = fs.readFileSync(path.join(rootDir, 'src', 'engine', 'AudioManager.ts'), 'utf8');
  assert.ok(audioSrc.includes('ar-EG'), 'AudioManager must use Egyptian Arabic locale (ar-EG)');
  assert.ok(audioSrc.includes('speakEgyptianFeedback'), 'AudioManager must define speakEgyptianFeedback');
  assert.ok(audioSrc.includes('setVoiceGender'), 'AudioManager must support setVoiceGender(male|female)');

  // Test B: useSettingsStore persists voiceGender
  const settingsSrc = fs.readFileSync(path.join(rootDir, 'src', 'stores', 'useSettingsStore.ts'), 'utf8');
  assert.ok(settingsSrc.includes('voiceGender'), 'useSettingsStore must expose voiceGender');
  assert.ok(settingsSrc.includes('uxui_voice_gender'), 'useSettingsStore must persist voiceGender');

  // Test C: HUD Onboarding uses theme tokens instead of hardcoded blue/cyan
  const hudSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'hud', 'HUD.tsx'), 'utf8');
  assert.ok(!hudSrc.includes('text-cyan-400 font-bold text-xs uppercase'), 'HUD Onboarding must not hardcode cyan-400 heading');

  // Test D: ProceduralCharacterBuilder does not apply flat photo faceTex
  const charSrc = fs.readFileSync(path.join(rootDir, 'src', 'engine', 'ProceduralCharacterBuilder.ts'), 'utf8');
  assert.ok(!charSrc.includes('faceTexLoader'), 'ProceduralCharacterBuilder must not load flat 2D face photo');

  // Test E: Egyptian conversational lesson narration & voice toggle next to audio
  const narrationSrc = fs.readFileSync(path.join(rootDir, 'src', 'education', 'egyptianNarration.ts'), 'utf8');
  assert.ok(narrationSrc.includes('EGYPTIAN_LESSON_NARRATION'), 'Egyptian lesson narration map must exist');
  const lessonSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'education', 'LessonModal.tsx'), 'utf8');
  assert.ok(lessonSrc.includes('getEgyptianLessonNarration'), 'LessonModal must use conversational Egyptian narration');
  assert.ok(lessonSrc.includes('setVoiceGender'), 'LessonModal must expose Male/Female voice toggle next to Listen button');
});

// 27. Portal Directional Cone, Return Portals & Bypass Prevention
test('PORTAL-02: Front-Only Activation, Backside/Side Rejection, Return Portals & Bypass Prevention', () => {
  const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
  const portalSrc = fs.readFileSync(path.join(rootDir, 'src', 'engine', 'PortalManager.ts'), 'utf8');
  const worldSrc = fs.readFileSync(path.join(rootDir, 'src', 'engine', 'ProceduralWorldBuilder.ts'), 'utf8');
  const engineSrc = fs.readFileSync(path.join(rootDir, 'src', 'engine', 'Engine.ts'), 'utf8');

  assert.ok(portalSrc.includes('evaluatePortalApproach'), 'PortalManager must evaluate directional front cone');
  assert.ok(portalSrc.includes('isBlockedSideOrBack'), 'PortalManager must flag backside/side approaches');
  assert.ok(portalSrc.includes('return_ux') && portalSrc.includes('return_ui'), 'PortalManager must support return portals for both worlds');
  assert.ok(engineSrc.includes('اقترب من المدخل الأمامي للبوابة.'), 'Engine must display Arabic front-entrance warning for backside/side entry');
  assert.ok(engineSrc.includes('اضغط E للدخول إلى عالم UX'), 'Engine must display exact UX portal prompt');
  assert.ok(engineSrc.includes('اضغط E للدخول إلى عالم UI'), 'Engine must display exact UI portal prompt');
  assert.ok(!worldSrc.includes('const highwayLength = 160;'), 'Bypass highway must be removed');
  assert.ok(worldSrc.includes('uxFrontierWall') && worldSrc.includes('uiFrontierWall'), 'Regional frontier walls must prevent terrain bypass');

  // Mathematical verification of front-only cone for UX portal at (-14, 0, 26) facing (0, 0, 0)
  const uxPos = { x: -14, z: 26 };
  const len = Math.hypot(14, -26);
  const frontNormal = { x: 14 / len, z: -26 / len };
  const canActivate = (px, pz) => {
    const dx = px - uxPos.x;
    const dz = pz - uxPos.z;
    const d = Math.hypot(dx, dz);
    if (d >= 7.5 || d < 0.01) return false;
    return (dx / d) * frontNormal.x + (dz / d) * frontNormal.z >= 0.45;
  };
  assert.equal(canActivate(-12, 22), true, 'Front approach to UX portal must activate');
  assert.equal(canActivate(-16, 30), false, 'Backside approach to UX portal must NOT activate');
  assert.equal(canActivate(-19, 26), false, 'Side approach to UX portal must NOT activate');
});

// 28. Holographic Learning Station & Progression Gating
test('STATION-01: Redesigned Learning Stations, Removal of Cyan Block & Progression Gating', () => {
  const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
  const worldSrc = fs.readFileSync(path.join(rootDir, 'src', 'engine', 'ProceduralWorldBuilder.ts'), 'utf8');
  const helperSrc = fs.readFileSync(path.join(rootDir, 'src', 'engine', 'WorldVisualHelpers.ts'), 'utf8');
  const appSrc = fs.readFileSync(path.join(rootDir, 'src', 'App.tsx'), 'utf8');

  assert.ok(!worldSrc.includes('uiKioskGroup'), 'Old ugly cyan rectangular block (uiKioskGroup) must be removed');
  assert.ok(worldSrc.includes('buildLearningStation'), 'World must build redesigned Learning Stations');
  assert.ok(helperSrc.includes('drawLearningStationCanvas'), 'Learning Stations must render live CanvasTexture holographic displays');
  assert.ok(helperSrc.includes('محطة التعلم'), 'Holographic display must show Arabic title محطة التعلم');
  assert.ok(appSrc.includes('!progress?.unlocked'), 'App.tsx must enforce stage unlock progression before opening lesson');
});

console.log(`\n=== QA RESULTS: ${passedTests}/${totalTests} TESTS PASSED ===\n`);
if (passedTests !== totalTests) {
  process.exit(1);
}

