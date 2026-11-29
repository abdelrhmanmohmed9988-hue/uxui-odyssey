import * as THREE from 'three';
import { createPortalEnergyMaterial } from './shaders/PortalEnergyShader';
import { createHologramMaterial } from './shaders/HologramShader';
import { StageMission, StageProgress } from '../types/education';

export interface BuiltPortal {
  group: THREE.Group;
  rings: THREE.Mesh[];
  core: THREE.Mesh;
  highlight: THREE.Mesh;
  indicator: THREE.Group;
}

export interface StationVisualHandle {
  path: 'ux' | 'ui';
  stageNumber: number;
  stage: StageMission;
  screenMesh: THREE.Mesh;
  screenCanvas: HTMLCanvasElement;
  screenTexture: THREE.CanvasTexture;
  pulseRing: THREE.Mesh;
  statusOrb: THREE.Mesh;
  playInteractPulse: () => void;
  /** All accent-colored materials on this station (updated on theme switch) */
  accentMats: THREE.MeshStandardMaterial[];
  /** The station's point-light for theme-color illumination */
  stationLight: THREE.PointLight;
  /** Last known progress (kept so applyTheme can redraw without re-fetching) */
  lastProgress: StageProgress | undefined;
  /** Active color theme (preserved across progress-only refreshes) */
  lastTheme: 'petrol' | 'neon';
}

/**
 * Generates a crisp high-DPI CanvasTexture for portal title plaques.
 */
function createPortalSignTexture(
  titleAr: string,
  subtitleEn: string,
  bgHex: string,
  borderHex: string,
  accentHex: string,
  textHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top/bottom accent bars
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, canvas.width, 14);
  ctx.fillRect(0, canvas.height - 14, canvas.width, 14);

  // Inner border
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 22, canvas.width - 40, canvas.height - 44);

  // Arabic Title
  ctx.fillStyle = textHex;
  ctx.font = 'bold 64px Cairo, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(titleAr, canvas.width / 2, 108);

  // English Subtitle
  ctx.fillStyle = accentHex;
  ctx.font = 'bold 30px Inter, Arial, sans-serif';
  ctx.fillText(subtitleEn, canvas.width / 2, 186);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws the live holographic display for an educational Learning Station
 * using real stage data and real student progression.
 */
export function drawLearningStationCanvas(
  canvas: HTMLCanvasElement,
  stage: StageMission,
  progress: StageProgress | undefined,
  isUiStyle: boolean,
  theme: 'petrol' | 'neon' = 'petrol'
) {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const unlocked = progress ? progress.unlocked : stage.stageNumber === 1;
  const completed = progress ? progress.completed : false;
  const bestScore = progress ? progress.bestScore : 0;

  // Theme colours (lighter, less black for better readability)
  const themeAccent = theme === 'neon' ? '#55FF00' : '#FF4E00';
  const themeAccentRgba = theme === 'neon' ? 'rgba(85,255,0,0.14)' : 'rgba(255,78,0,0.16)';
  const bg0 = theme === 'neon' ? 'rgba(28,39,58,0.90)' : 'rgba(13,68,75,0.90)';
  const bg1 = theme === 'neon' ? 'rgba(38,52,76,0.88)' : 'rgba(18,85,94,0.88)';
  const textSecondary = theme === 'neon' ? '#e2e8f0' : '#eadbc5';
  const textMain = theme === 'neon' ? '#FFFFFF' : '#FAF6F0';

  // Theme-aligned translucent glass panel background
  const bgGradient = ctx.createLinearGradient(0, 0, 0, h);
  bgGradient.addColorStop(0, bg0);
  bgGradient.addColorStop(1, bg1);

  // Rounded panel
  const r = 28;
  ctx.beginPath();
  ctx.moveTo(r, 8);
  ctx.lineTo(w - r, 8);
  ctx.quadraticCurveTo(w - 8, 8, w - 8, r);
  ctx.lineTo(w - 8, h - r);
  ctx.quadraticCurveTo(w - 8, h - 8, w - r, h - 8);
  ctx.lineTo(r, h - 8);
  ctx.quadraticCurveTo(8, h - 8, 8, h - r);
  ctx.lineTo(8, r);
  ctx.quadraticCurveTo(8, 8, r, 8);
  ctx.closePath();
  ctx.fillStyle = bgGradient;
  ctx.fill();

  const accentColor = !unlocked
    ? '#94a3b8'
    : completed
    ? themeAccent
    : themeAccent;

  ctx.lineWidth = 5;
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  // Top Header Strip
  ctx.fillStyle = themeAccentRgba;
  ctx.fillRect(28, 26, w - 56, 62);

  // Icon & Stage Label
  ctx.fillStyle = accentColor;
  ctx.font = 'bold 32px Cairo, Inter, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const headerLabel = `محطة التعلم • المرحلة ${stage.stageNumber} (${stage.path.toUpperCase()})`;
  ctx.fillText(headerLabel, w - 48, 57);

  // Status Pill on left of header
  ctx.textAlign = 'left';
  const statusText = completed
    ? `✅ مكتمل (${bestScore}%)`
    : unlocked
    ? '⚡ جاهز للتعلم'
    : '🔒 مقفل';
  ctx.fillStyle = completed ? themeAccent : unlocked ? textMain : '#f87171';
  ctx.font = 'bold 28px Cairo, Arial, sans-serif';
  ctx.fillText(statusText, 48, 57);

  // Lesson Title (Arabic)
  ctx.textAlign = 'center';
  ctx.fillStyle = textMain;
  ctx.font = 'bold 46px Cairo, Arial, sans-serif';
  const title = stage.titleAr.length > 32 ? stage.titleAr.slice(0, 30) + '…' : stage.titleAr;
  ctx.fillText(title, w / 2, 150);

  // Short objective description
  const obj = stage.objectivesAr[0] || '';
  const shortObj = obj.length > 50 ? obj.slice(0, 48) + '…' : obj;
  ctx.fillStyle = textSecondary;
  ctx.font = '30px Cairo, Arial, sans-serif';
  ctx.fillText(shortObj, w / 2, 215);

  // Progress bar
  const barX = 90;
  const barY = 270;
  const barW = w - 180;
  const barH = 18;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(barX, barY, barW, barH);
  const fillPct = completed ? Math.max(0.7, bestScore / 100) : unlocked ? 0.15 : 0.0;
  ctx.fillStyle = accentColor;
  ctx.fillRect(barX, barY, barW * fillPct, barH);

  // Bottom Interaction Callout
  ctx.fillStyle = unlocked ? accentColor : '#f87171';
  ctx.font = 'bold 34px Cairo, Arial, sans-serif';
  const cta = unlocked
    ? 'استعد لبدء الدرس • اضغط [E]'
    : 'أكمل المرحلة السابقة (70%+) للفتح';
  ctx.fillText(cta, w / 2, 345);
}

/**
 * Creates a floating interaction beacon + ground highlight ring placed in front of a portal.
 */
function createPortalIndicators(
  portalGroup: THREE.Group,
  accentHex: number,
  frontOffsetZ: number = 3.2
): { highlight: THREE.Mesh; indicator: THREE.Group } {
  const highlightGeom = new THREE.RingGeometry(4.2, 6.2, 36);
  highlightGeom.rotateX(-Math.PI * 0.5);
  const highlightMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const highlight = new THREE.Mesh(highlightGeom, highlightMat);
  highlight.position.set(0, 0.48, frontOffsetZ);
  highlight.visible = false;
  portalGroup.add(highlight);

  const indicator = new THREE.Group();
  indicator.position.set(0, 9.2, frontOffsetZ * 0.5);
  indicator.visible = false;

  const beaconMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.8,
  });
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), beaconMat);
  indicator.add(diamond);

  const coreGem = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.38, 0.38),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  indicator.add(coreGem);
  portalGroup.add(indicator);

  return { highlight, indicator };
}

/**
 * PART 1: Monumental UX World Portal
 * Natural stone (#E5D4BB), deep petrol (#062C30), subtle orange (#FF4E00) lighting,
 * front ceremonial steps, solid architectural back wall, and integrated energy arch.
 */
export function buildMonumentalUxPortal(
  pos: THREE.Vector3,
  lookTarget: THREE.Vector3,
  portalTex: THREE.Texture,
  registerCollider: (obj: THREE.Object3D) => void,
  animatedObjects: { update: (delta: number, elapsed: number) => void }[]
): BuiltPortal {
  const group = new THREE.Group();
  group.position.copy(pos);
  group.lookAt(lookTarget.x, pos.y, lookTarget.z);
  group.name = 'UX_World_Portal';

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe5d4bb, roughness: 0.62, metalness: 0.06 });
  const petrolMat = new THREE.MeshStandardMaterial({ color: 0x0f4d54, roughness: 0.38, metalness: 0.45 });
  const orangeGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff4e00,
    emissive: new THREE.Color(0xff4e00),
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });

  // Stepped Ceremonial Stone Dais
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.4, 9.5), petrolMat);
  step1.position.set(0, 0.2, 0);
  step1.receiveShadow = true;
  group.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.45, 7.6), stoneMat);
  step2.position.set(0, 0.55, 0);
  step2.receiveShadow = true;
  group.add(step2);

  // Front Approach Threshold Marker (Glowing Orange Strip)
  const thresholdStrip = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.08, 0.45), orangeGlowMat);
  thresholdStrip.position.set(0, 0.8, 3.5);
  group.add(thresholdStrip);

  // Twin Monumental Stone & Petrol Pylons
  for (const sx of [-4.4, 4.4]) {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 2.8), petrolMat);
    plinth.position.set(sx, 1.4, 0);
    plinth.castShadow = true;
    group.add(plinth);
    registerCollider(plinth);

    const column = new THREE.Mesh(new THREE.BoxGeometry(1.85, 7.8, 2.2), stoneMat);
    column.position.set(sx, 5.8, 0);
    column.castShadow = true;
    group.add(column);
    registerCollider(column);

    // Petrol vertical accent inlay
    const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.2, 2.35), petrolMat);
    inlay.position.set(sx, 5.8, 0);
    group.add(inlay);

    // Subtle orange light strip on inner face
    const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 6.4, 0.25), orangeGlowMat);
    lightStrip.position.set(sx > 0 ? sx - 0.96 : sx + 0.96, 5.6, 0.65);
    group.add(lightStrip);

    // Front lantern brazier
    const brazierPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.5, 1.3, 12), petrolMat);
    brazierPedestal.position.set(sx * 0.85, 1.35, 3.1);
    group.add(brazierPedestal);
    registerCollider(brazierPedestal);

    const brazierOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), orangeGlowMat);
    brazierOrb.position.set(sx * 0.85, 2.25, 3.1);
    group.add(brazierOrb);
  }

  // Sculpted Architectural Canopy / Lintel
  const lintelBase = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.5, 3.0), petrolMat);
  lintelBase.position.set(0, 9.8, 0);
  lintelBase.castShadow = true;
  group.add(lintelBase);
  registerCollider(lintelBase);

  const canopyCap = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.65, 3.6), stoneMat);
  canopyCap.position.set(0, 10.85, 0);
  canopyCap.castShadow = true;
  group.add(canopyCap);

  // Readable Arabic Signboard on Front Lintel
  const signTex = createPortalSignTexture(
    'عالم تجربة المستخدم UX',
    'UX WORLD • NATURAL DESIGN CITY',
    '#062C30',
    '#E5D4BB',
    '#FF4E00',
    '#F7F2EB'
  );
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8.6, 1.9),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  signMesh.position.set(0, 9.85, 1.55);
  group.add(signMesh);

  // Solid Rear Architectural Backing Wall (prevents confusing backside entry)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 8.2, 0.7), petrolMat);
  backWall.position.set(0, 4.9, -1.05);
  backWall.castShadow = true;
  group.add(backWall);
  registerCollider(backWall);

  // Integrated Energy Portal Field (recessed inside the archway)
  const coreMat = createPortalEnergyMaterial({
    primaryColor: new THREE.Color(0x10b981),
    secondaryColor: new THREE.Color(0xff4e00),
    coreColor: new THREE.Color(0xe5d4bb),
    swirlSpeed: 1.2,
    pulseSpeed: 1.6,
    texture: portalTex,
  });
  const core = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 7.6), coreMat);
  core.position.set(0, 4.9, -0.35);
  group.add(core);

  // Subtle decorative stone-petrol energy ring frame
  const archRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.15, 0.14, 12, 40),
    orangeGlowMat
  );
  archRing.position.set(0, 4.9, 0.15);
  group.add(archRing);

  const uxLight = new THREE.PointLight(0xff4e00, 1.8, 18);
  uxLight.position.set(0, 5.2, 3.0);
  group.add(uxLight);

  const { highlight, indicator } = createPortalIndicators(group, 0xff4e00, 3.4);

  animatedObjects.push({
    update: (delta, elapsed) => {
      coreMat.uniforms.uTime.value = elapsed;
      archRing.rotation.z += delta * 0.35;
      if (indicator.visible) {
        indicator.rotation.y += delta * 2.0;
      }
    },
  });

  return { group, rings: [archRing], core, highlight, indicator };
}

/**
 * PART 1: Futuristic UI World Portal
 * Midnight metallic (#0A0A0A), neon green (#55FF00) & cyan (#00f0ff),
 * holographic side fins, rotating gyro frame, and solid reactor backplate.
 */
export function buildFuturisticUiPortal(
  pos: THREE.Vector3,
  lookTarget: THREE.Vector3,
  portalTex: THREE.Texture,
  registerCollider: (obj: THREE.Object3D) => void,
  animatedObjects: { update: (delta: number, elapsed: number) => void }[]
): BuiltPortal {
  const group = new THREE.Group();
  group.position.copy(pos);
  group.lookAt(lookTarget.x, pos.y, lookTarget.z);
  group.name = 'UI_World_Portal';

  const midnightMat = new THREE.MeshStandardMaterial({ color: 0x283548, metalness: 0.72, roughness: 0.28 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.88, roughness: 0.22 });
  const neonGreenMat = new THREE.MeshStandardMaterial({
    color: 0x55ff00,
    emissive: new THREE.Color(0x55ff00),
    emissiveIntensity: 2.1,
  });
  const neonCyanMat = new THREE.MeshStandardMaterial({
    color: 0x00f0ff,
    emissive: new THREE.Color(0x00f0ff),
    emissiveIntensity: 1.8,
  });

  // Hexagonal Cybernetic Base Platform
  const baseHex = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.4, 0.45, 6), midnightMat);
  baseHex.position.set(0, 0.22, 0);
  baseHex.receiveShadow = true;
  group.add(baseHex);

  const innerDeck = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 0.35, 6), titaniumMat);
  innerDeck.position.set(0, 0.55, 0);
  innerDeck.receiveShadow = true;
  group.add(innerDeck);

  // Front Holographic Entry Ramp Strip
  const entryStrip = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.08, 0.45), neonGreenMat);
  entryStrip.position.set(0, 0.76, 3.6);
  group.add(entryStrip);

  // Angled Futuristic Cantilevered Towers
  for (const sx of [-4.6, 4.6]) {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.6, 9.6, 2.2), midnightMat);
    pylon.position.set(sx, 5.2, 0);
    pylon.rotation.z = sx > 0 ? 0.07 : -0.07;
    pylon.castShadow = true;
    group.add(pylon);
    registerCollider(pylon);

    // Glowing Neon Conduit Strips
    const conduit = new THREE.Mesh(new THREE.BoxGeometry(0.18, 9.0, 0.35), neonCyanMat);
    conduit.position.set(sx > 0 ? sx - 0.82 : sx + 0.82, 5.2, 0.85);
    conduit.rotation.z = sx > 0 ? 0.07 : -0.07;
    group.add(conduit);

    // Translucent Holographic Side Wing Fin
    const holoMat = createHologramMaterial({
      color: new THREE.Color(0x00f0ff),
      scanlineDensity: 35.0,
      fresnelPower: 2.0,
    });
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 6.8, 1.8), holoMat);
    fin.position.set(sx > 0 ? sx + 1.15 : sx - 1.15, 5.4, 0.4);
    group.add(fin);

    animatedObjects.push({
      update: (_d, elapsed) => {
        holoMat.uniforms.uTime.value = elapsed;
      },
    });
  }

  // Sleek Futuristic Overhead Tech Crown
  const crown = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.5, 2.8), midnightMat);
  crown.position.set(0, 10.2, 0);
  crown.castShadow = true;
  group.add(crown);
  registerCollider(crown);

  const crownTrim = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.2, 3.0), neonGreenMat);
  crownTrim.position.set(0, 11.0, 0);
  group.add(crownTrim);

  // Readable Arabic Signboard on Front Header
  const signTex = createPortalSignTexture(
    'عالم واجهة المستخدم UI',
    'UI WORLD • FUTURISTIC TECH METROPOLIS',
    '#0A0A0A',
    '#55FF00',
    '#00f0ff',
    '#FFFFFF'
  );
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8.6, 1.9),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  signMesh.position.set(0, 10.2, 1.45);
  group.add(signMesh);

  // Solid Rear Reactor Shield (prevents backside entry)
  const backShield = new THREE.Mesh(new THREE.BoxGeometry(7.2, 8.8, 0.7), midnightMat);
  backShield.position.set(0, 5.0, -1.05);
  backShield.castShadow = true;
  group.add(backShield);
  registerCollider(backShield);

  // Dynamic Holographic Energy Field
  const coreMat = createPortalEnergyMaterial({
    primaryColor: new THREE.Color(0x00f0ff),
    secondaryColor: new THREE.Color(0x55ff00),
    coreColor: new THREE.Color(0xffffff),
    swirlSpeed: 2.2,
    pulseSpeed: 2.8,
    texture: portalTex,
  });
  const core = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 8.0), coreMat);
  core.position.set(0, 5.0, -0.35);
  group.add(core);

  // Suspended Rotating Gyro-Ring
  const gyroRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.14, 10, 6), neonGreenMat);
  gyroRing.position.set(0, 5.0, 0.2);
  group.add(gyroRing);

  const uiLight = new THREE.PointLight(0x00f0ff, 2.0, 18);
  uiLight.position.set(0, 5.5, 3.2);
  group.add(uiLight);

  const { highlight, indicator } = createPortalIndicators(group, 0x55ff00, 3.4);

  animatedObjects.push({
    update: (delta, elapsed) => {
      coreMat.uniforms.uTime.value = elapsed;
      gyroRing.rotation.z -= delta * 0.9;
      if (indicator.visible) {
        indicator.rotation.y += delta * 2.2;
      }
    },
  });

  return { group, rings: [gyroRing], core, highlight, indicator };
}

/**
 * PART 8: Return Portal inside UX or UI World
 */
export function buildReturnPortal(
  region: 'ux' | 'ui',
  pos: THREE.Vector3,
  lookTarget: THREE.Vector3,
  portalTex: THREE.Texture,
  registerCollider: (obj: THREE.Object3D) => void,
  animatedObjects: { update: (delta: number, elapsed: number) => void }[]
): BuiltPortal {
  const group = new THREE.Group();
  group.position.copy(pos);
  group.lookAt(lookTarget.x, pos.y, lookTarget.z);
  group.name = `Return_Portal_${region.toUpperCase()}`;

  const isUi = region === 'ui';
  const frameMat = new THREE.MeshStandardMaterial({
    color: isUi ? 0x0a0a0a : 0x062c30,
    metalness: isUi ? 0.85 : 0.45,
    roughness: isUi ? 0.25 : 0.45,
  });
  const accentHex = isUi ? 0x55ff00 : 0xff4e00;
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.8,
  });

  const dais = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.8, 0.45, 24), frameMat);
  dais.position.set(0, 0.22, 0);
  group.add(dais);

  for (const sx of [-3.4, 3.4]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.8, 1.4), frameMat);
    col.position.set(sx, 3.6, 0);
    col.castShadow = true;
    group.add(col);
    registerCollider(col);
  }

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.2, 1.8), frameMat);
  lintel.position.set(0, 7.2, 0);
  group.add(lintel);

  const signTex = createPortalSignTexture(
    'العودة إلى الساحة المركزية',
    'RETURN TO CENTRAL PLAZA',
    isUi ? '#0A0A0A' : '#062C30',
    isUi ? '#FFFFFF' : '#E5D4BB',
    isUi ? '#55FF00' : '#FF4E00',
    '#FFFFFF'
  );
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.5), new THREE.MeshBasicMaterial({ map: signTex }));
  sign.position.set(0, 7.2, 0.95);
  group.add(sign);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 6.4, 0.5), frameMat);
  backWall.position.set(0, 3.6, -0.75);
  group.add(backWall);
  registerCollider(backWall);

  const coreMat = createPortalEnergyMaterial({
    primaryColor: new THREE.Color(isUi ? 0x00f0ff : 0x10b981),
    secondaryColor: new THREE.Color(accentHex),
    coreColor: new THREE.Color(0xffffff),
    swirlSpeed: 1.6,
    pulseSpeed: 2.0,
    texture: portalTex,
  });
  const core = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.0), coreMat);
  core.position.set(0, 3.6, -0.2);
  group.add(core);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.1, 10, 32), accentMat);
  ring.position.set(0, 3.6, 0.15);
  group.add(ring);

  const { highlight, indicator } = createPortalIndicators(group, accentHex, 2.8);

  animatedObjects.push({
    update: (delta, elapsed) => {
      coreMat.uniforms.uTime.value = elapsed;
      ring.rotation.z += delta * 0.7;
      if (indicator.visible) indicator.rotation.y += delta * 2.0;
    },
  });

  return { group, rings: [ring], core, highlight, indicator };
}

/**
 * PART 6 & 7: Redesigned Holographic Learning Station (UI) & Natural Elegant Learning Station (UX).
 * Zero ugly cyan blocks or plain black cylinders.
 */
export function buildLearningStation(
  path: 'ux' | 'ui',
  stage: StageMission,
  pos: THREE.Vector3,
  rotY: number,
  registerCollider: (obj: THREE.Object3D) => void,
  animatedObjects: { update: (delta: number, elapsed: number) => void }[]
): { group: THREE.Group; handle: StationVisualHandle } {
  const isUi = path === 'ui';
  const group = new THREE.Group();
  group.position.copy(pos);
  group.rotation.y = rotY;
  group.name = `LearningStation_${path.toUpperCase()}_${stage.stageNumber}`;

  const baseDarkMat = new THREE.MeshStandardMaterial({
    color: isUi ? 0x0a0a0a : 0x062c30,
    metalness: isUi ? 0.85 : 0.45,
    roughness: isUi ? 0.25 : 0.42,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: isUi ? 0x64748b : 0xe5d4bb,
    metalness: isUi ? 0.85 : 0.15,
    roughness: isUi ? 0.22 : 0.55,
  });
  const accentHex = isUi ? 0x00f0ff : 0xff4e00;
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  const glassLensMat = new THREE.MeshPhysicalMaterial({
    color: isUi ? 0xe0f2fe : 0xfef3c7,
    transmission: 0.85,
    transparent: true,
    opacity: 0.92,
    roughness: 0.08,
    ior: 1.5,
  });

  // 1. Sculpted Multi-Tiered Circular / Curved Pedestal
  const plinthOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.75, 0.24, 32), baseDarkMat);
  plinthOuter.position.set(0, 0.12, 0);
  plinthOuter.receiveShadow = true;
  group.add(plinthOuter);

  const plinthInner = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.34, 32), trimMat);
  plinthInner.position.set(0, 0.38, 0);
  plinthInner.castShadow = true;
  plinthInner.receiveShadow = true;
  group.add(plinthInner);
  registerCollider(plinthInner);

  // Glowing Base Underglow Ring
  const pulseRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.045, 10, 40), accentMat);
  pulseRing.rotation.x = Math.PI * 0.5;
  pulseRing.position.set(0, 0.26, 0);
  group.add(pulseRing);

  // Tapered Sculpted Column & Emitter Crown
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 0.95, 24), baseDarkMat);
  column.position.set(0, 0.95, 0);
  column.castShadow = true;
  group.add(column);
  registerCollider(column);

  const emitterCollar = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 12, 32), trimMat);
  emitterCollar.rotation.x = Math.PI * 0.5;
  emitterCollar.position.set(0, 1.44, 0);
  group.add(emitterCollar);

  // Curved Metallic Projector Arm + Glass Lens
  const projectorLens = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.14, 24), glassLensMat);
  projectorLens.position.set(0, 1.48, 0);
  group.add(projectorLens);

  // 2. Floating Transparent Holographic Display (CanvasTexture)
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 768;
  screenCanvas.height = 384;
  drawLearningStationCanvas(screenCanvas, stage, undefined, isUi);

  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.needsUpdate = true;

  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTexture,
    transparent: true,
    opacity: 0.96,
    side: THREE.DoubleSide,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 1.32), screenMat);
  screenMesh.position.set(0, 2.55, 0);
  group.add(screenMesh);

  // Subtle Holographic Scanline Aura Frame behind display
  const holoBackMat = createHologramMaterial({
    color: new THREE.Color(accentHex),
    scanlineDensity: 28.0,
    fresnelPower: 2.4,
  });
  const holoAura = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 1.42), holoBackMat);
  holoAura.position.set(0, 2.55, -0.03);
  group.add(holoAura);

  // Status Indicator Orb above holographic screen
  const statusOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), accentMat);
  statusOrb.position.set(0, 3.42, 0);
  group.add(statusOrb);

  // Subtle PointLight for local station illumination
  const stationLight = new THREE.PointLight(accentHex, 1.1, 8);
  stationLight.position.set(0, 2.2, 0.6);
  group.add(stationLight);

  let interactPulseTimer = 0;
  const playInteractPulse = () => {
    interactPulseTimer = 1.0;
  };

  animatedObjects.push({
    update: (delta, elapsed) => {
      holoBackMat.uniforms.uTime.value = elapsed;
      const bob = Math.sin(elapsed * 2.1 + stage.stageNumber) * 0.06;
      screenMesh.position.y = 2.55 + bob;
      holoAura.position.y = 2.55 + bob;
      statusOrb.position.y = 3.42 + bob * 1.2;
      statusOrb.rotation.y += delta * 1.8;

      if (interactPulseTimer > 0) {
        interactPulseTimer = Math.max(0, interactPulseTimer - delta * 2.0);
        const s = 1 + Math.sin(interactPulseTimer * Math.PI) * 0.14;
        screenMesh.scale.set(s, s, s);
        pulseRing.scale.set(s, s, 1);
      } else {
        screenMesh.scale.set(1, 1, 1);
        pulseRing.scale.set(1, 1, 1);
      }
    },
  });

  const handle: StationVisualHandle = {
    path,
    stageNumber: stage.stageNumber,
    stage,
    screenMesh,
    screenCanvas,
    screenTexture,
    pulseRing,
    statusOrb,
    playInteractPulse,
    accentMats: [accentMat],
    stationLight,
    lastProgress: undefined,
    lastTheme: 'petrol',
  };

  return { group, handle };
}

/**
 * Updates a Learning Station's 3D holographic display with live student progress.
 */
export function updateLearningStationVisual(
  handle: StationVisualHandle,
  progress: StageProgress | undefined,
  theme?: 'petrol' | 'neon'
) {
  const isUi = handle.path === 'ui';
  const activeTheme = theme ?? handle.lastTheme ?? 'petrol';
  handle.lastProgress = progress;
  handle.lastTheme = activeTheme;
  drawLearningStationCanvas(handle.screenCanvas, handle.stage, progress, isUi, activeTheme);
  handle.screenTexture.needsUpdate = true;

  const themeHex = activeTheme === 'neon' ? 0x55ff00 : 0xff4e00;
  const unlocked = progress ? progress.unlocked : handle.stageNumber === 1;
  const newColor = !unlocked ? 0x64748b : themeHex;

  const orbMat = handle.statusOrb.material as THREE.MeshStandardMaterial;
  orbMat.color.setHex(newColor);
  orbMat.emissive.setHex(newColor);
}

/**
 * Draws an electronic-city circuit board & urban grid pattern onto a canvas
 * using the active game color theme ('petrol' or 'neon').
 */
export function drawElectronicCityFloorCanvas(
  canvas: HTMLCanvasElement,
  theme: 'petrol' | 'neon',
  region: 'ux' | 'ui'
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  const isNeon = theme === 'neon';
  const baseBg = isNeon ? '#1f2b3d' : (region === 'ux' ? '#14535c' : '#124c55');
  const panelBg = isNeon ? '#2b3b52' : '#1c6a75';
  const accent = isNeon ? '#55ff00' : '#ff4e00';
  const secondary = isNeon ? '#d9f99d' : '#e5d4bb';
  const gridLine = isNeon ? 'rgba(85, 255, 0, 0.16)' : 'rgba(229, 212, 187, 0.16)';

  // 1. Base metallic/asphalt substrate
  ctx.fillStyle = baseBg;
  ctx.fillRect(0, 0, w, h);

  // 2. Subtle urban electronic block pads
  const blockSize = 128;
  for (let x = 0; x < w; x += blockSize) {
    for (let y = 0; y < h; y += blockSize) {
      if (((x / blockSize) + (y / blockSize)) % 2 === 0) {
        ctx.fillStyle = panelBg;
        ctx.fillRect(x + 8, y + 8, blockSize - 16, blockSize - 16);
      }
      // Subtle outer tile grid
      ctx.strokeStyle = gridLine;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, blockSize - 4, blockSize - 4);
    }
  }

  // 3. Electronic City Circuit Traces (horizontal, vertical & 45-deg bends)
  ctx.strokeStyle = accent;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawTrace = (pts: [number, number][], lw: number, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw;
    ctx.shadowColor = accent;
    ctx.shadowBlur = lw > 3 ? 10 : 4;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Primary Data Highways
  drawTrace([[0, 64], [320, 64], [384, 128], [640, 128], [704, 64], [1024, 64]], 4.5, 0.85);
  drawTrace([[0, 576], [256, 576], [320, 512], [704, 512], [768, 576], [1024, 576]], 4.5, 0.85);
  drawTrace([[64, 0], [64, 320], [128, 384], [128, 640], [64, 704], [64, 1024]], 4.5, 0.85);
  drawTrace([[576, 0], [576, 256], [512, 320], [512, 704], [576, 768], [576, 1024]], 4.5, 0.85);

  // Secondary Circuit Branches
  drawTrace([[192, 0], [192, 192], [256, 256], [448, 256], [448, 448]], 2.5, 0.6);
  drawTrace([[832, 0], [832, 256], [768, 320], [768, 704], [896, 832], [896, 1024]], 2.5, 0.6);
  drawTrace([[0, 832], [256, 832], [320, 896], [640, 896], [704, 832], [1024, 832]], 2.5, 0.6);
  drawTrace([[320, 192], [384, 256], [384, 448], [320, 512]], 2, 0.45);
  drawTrace([[640, 192], [704, 256], [704, 448], [640, 512]], 2, 0.45);

  // 4. Electronic City Hexagonal Hubs & Microchip Nodes
  const drawHexHub = (cx: number, cy: number, r: number) => {
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    // Inner secondary ring
    ctx.strokeStyle = secondary;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
    ctx.stroke();

    // Center node
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawHexHub(256, 256, 38);
  drawHexHub(768, 256, 38);
  drawHexHub(256, 768, 38);
  drawHexHub(768, 768, 38);
  drawHexHub(512, 512, 52);

  // 5. Microchip Junction Dots
  const junctions: [number, number][] = [
    [320, 64], [640, 128], [128, 384], [512, 320],
    [192, 192], [448, 448], [832, 256], [320, 896], [704, 832],
  ];
  for (const [jx, jy] of junctions) {
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.arc(jx, jy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(jx, jy, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function createElectronicCityFloorTexture(
  theme: 'petrol' | 'neon',
  region: 'ux' | 'ui',
  repeatX: number = 14,
  repeatY: number = 14
): { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  drawElectronicCityFloorCanvas(canvas, theme, region);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  return { canvas, texture };
}
