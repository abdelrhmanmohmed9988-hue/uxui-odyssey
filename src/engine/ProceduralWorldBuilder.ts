import * as THREE from 'three';
import { createPortalEnergyMaterial } from './shaders/PortalEnergyShader';
import { createWaterMaterial } from './shaders/WaterShader';
import { createHologramMaterial } from './shaders/HologramShader';
import { TextureGenerator } from './TextureGenerator';
import { ChestRarity } from '../types/economy';
import { UX_STAGES } from '../education/curriculum/uxStages';
import { UI_STAGES } from '../education/curriculum/uiStages';
import {
  BuiltPortal,
  StationVisualHandle,
  buildMonumentalUxPortal,
  buildFuturisticUiPortal,
  buildReturnPortal,
  buildLearningStation,
  createElectronicCityFloorTexture,
  drawElectronicCityFloorCanvas,
  updateLearningStationVisual,
} from './WorldVisualHelpers';

export interface WorldBuildResult {
  scene: THREE.Group;
  colliders: THREE.Box3[];
  portals: {
    ux: BuiltPortal;
    ui: BuiltPortal;
    return_ux: BuiltPortal;
    return_ui: BuiltPortal;
  };
  stationHandles: StationVisualHandle[];
  animatedObjects: {
    update: (delta: number, elapsed: number) => void;
  }[];
  interactiveNodes: Array<{
    id: string;
    type: 'portal' | 'chest' | 'stage_station' | 'remediation_station' | 'shop_station';
    position: THREE.Vector3;
    data: any;
    promptEn: string;
    promptAr: string;
    interact: () => void;
  }>;
  applyTheme: (theme: 'petrol' | 'neon') => void;
}

export class ProceduralWorldBuilder {
  public static buildWorld(): WorldBuildResult {
    const worldGroup = new THREE.Group();
    worldGroup.name = 'ConnectedOpenWorld';

    // FIX: Defer bounding-box computation until after updateMatrixWorld(true)
    // so all child objects have correct world-space positions.
    const colliders: THREE.Box3[] = [];
    const deferredColliderMeshes: THREE.Object3D[] = []; // meshes to register after matrix update
    const registerCollider = (obj: THREE.Object3D) => { deferredColliderMeshes.push(obj); };

    const animatedObjects: { update: (delta: number, elapsed: number) => void }[] = [];
    const interactiveNodes: WorldBuildResult['interactiveNodes'] = [];
    const stationHandles: StationVisualHandle[] = [];

    // Shared PBR Materials with natural, realistic tones
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x374151, // Realistic dark asphalt
      roughness: 0.85,
      metalness: 0.1,
    });
    const curbMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db, // Light concrete curb
      roughness: 0.7,
      metalness: 0.05,
    });
    const stonePathMat = new THREE.MeshStandardMaterial({
      color: 0xe5e7eb, // Light civic stone pavers
      roughness: 0.65,
      metalness: 0.05,
    });
    const woodBenchMat = new THREE.MeshStandardMaterial({
      color: 0x92400e, // Warm natural cedar wood
      roughness: 0.55,
      metalness: 0.05,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0f9ff,
      transmission: 0.88,
      opacity: 1.0,
      transparent: true,
      roughness: 0.08,
      ior: 1.52,
    });
    const whitePlasterMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.45,
      metalness: 0.05,
    });
    const architecturalSteelMat = new THREE.MeshStandardMaterial({
      color: 0x64748b, // Architectural slate steel
      metalness: 0.7,
      roughness: 0.35,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.8,
      roughness: 0.3,
    });
    const neonCyanMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: new THREE.Color(0x00f0ff),
      emissiveIntensity: 2.0,
    });
    const neonMagentaMat = new THREE.MeshStandardMaterial({
      color: 0xff007f,
      emissive: new THREE.Color(0xff007f),
      emissiveIntensity: 2.0,
    });
    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0x16a34a, // Vibrant lush clover green
      roughness: 0.75,
      metalness: 0.05,
    });
    const foliageDarkMat = new THREE.MeshStandardMaterial({
      color: 0x15803d, // Deep forest green
      roughness: 0.8,
      metalness: 0.05,
    });
    const barkMat = new THREE.MeshStandardMaterial({
      color: 0x713f12, // Natural rich tree bark
      roughness: 0.85,
    });

    // =========================================================================
    // 0b. LOAD TEXTURES (Integrating user-supplied assets from /textures)
    // =========================================================================
    const texLoader = new THREE.TextureLoader();

    // 1. High-res seamless grass terrain texture
    const baseUrl = import.meta.env.BASE_URL || '/';
    const embedded = (window as unknown as { __EMBEDDED_ASSETS__?: Record<string, string> }).__EMBEDDED_ASSETS__;
    const resolveAsset = (rel: string) => (embedded && embedded[rel]) ? embedded[rel] : `${baseUrl}${rel}`;
    const grassTex = texLoader.load(resolveAsset('textures/ground_grass_seamless.jpg'));
    grassTex.wrapS = THREE.RepeatWrapping;
    grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(40, 40);
    grassTex.colorSpace = THREE.SRGBColorSpace;

    // 2. Portal vortex energy texture (from textures/portal_energy.jpg)
    const portalTex = texLoader.load(resolveAsset('textures/portal_energy.jpg'));
    portalTex.colorSpace = THREE.SRGBColorSpace;

    // 3. Theme-synchronized Electronic City Circuit Floor Textures (UX & UI)
    let currentTheme: 'petrol' | 'neon' = 'petrol';
    try {
      const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('uxui_color_theme') : null;
      if (saved === 'neon' || saved === 'petrol') currentTheme = saved;
    } catch {
      // Fallback to petrol
    }

    const uxCircuitFloor = createElectronicCityFloorTexture(currentTheme, 'ux', 8, 16);
    const uiCircuitFloor = createElectronicCityFloorTexture(currentTheme, 'ui', 16, 14);
    const themeAccentMats: THREE.MeshStandardMaterial[] = [];
    const themePointLights: THREE.PointLight[] = [];

    const getThemeAccentHex = (t: 'petrol' | 'neon') => (t === 'neon' ? 0x55ff00 : 0xff4e00);
    const createThemeStripMat = (intensity: number = 1.6) => {
      const hex = getThemeAccentHex(currentTheme);
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: new THREE.Color(hex),
        emissiveIntensity: intensity,
        roughness: 0.2,
      });
      themeAccentMats.push(mat);
      return mat;
    };

    // Procedural fallback stone textures
    const stoneTex = TextureGenerator.createStonePaversTexture();
    stoneTex.colorSpace = THREE.SRGBColorSpace;
    stonePathMat.map = stoneTex;
    stonePathMat.needsUpdate = true;

    // =========================================================================
    // 0c. GRAND MASTER CONTINUOUS GROUND TERRAIN (NO BLACK VOID ANYWHERE!)
    // =========================================================================
    const masterTerrainGeom = new THREE.PlaneGeometry(500, 650, 48, 48);
    masterTerrainGeom.rotateX(-Math.PI * 0.5);
    const masterTerrainMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e, // Vibrant meadow green
      roughness: 0.85,
      map: grassTex,
    });
    const masterTerrain = new THREE.Mesh(masterTerrainGeom, masterTerrainMat);
    masterTerrain.position.set(0, -0.45, 0);
    masterTerrain.receiveShadow = true;
    worldGroup.add(masterTerrain);

    // =========================================================================
    // 1. CENTRAL GATE PLAZA (Spawn Area: 0, 0, 0)
    // =========================================================================
    const plazaRadius = 34;
    const plazaGeom = new THREE.CylinderGeometry(plazaRadius, plazaRadius + 1.5, 0.45, 48);
    // Light civic limestone plaza pavers (bright, elegant, welcoming)
    const plazaMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.5,
      metalness: 0.08,
      map: stoneTex,
    });
    const plaza = new THREE.Mesh(plazaGeom, plazaMat);
    plaza.position.set(0, -0.22, 0);
    plaza.receiveShadow = true;
    worldGroup.add(plaza);

    // Outer Plaza Decorative Border Ring
    const borderRingGeom = new THREE.RingGeometry(plazaRadius - 1.5, plazaRadius, 48);
    const borderRing = new THREE.Mesh(borderRingGeom, curbMat);
    borderRing.rotation.x = -Math.PI * 0.5;
    borderRing.position.set(0, 0.02, 0);
    borderRing.receiveShadow = true;
    worldGroup.add(borderRing);

    // Central Plaza Grand Fountain Feature (Positioned behind spawn at Z: -14 so player spawns in open ceremonial medallion)
    {
      const fountainGroup = new THREE.Group();
      fountainGroup.position.set(0, 0, -14);

      // Outer stone basin rim
      const basinOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(6.5, 7.0, 0.8, 32),
        stonePathMat
      );
      basinOuter.position.set(0, 0.4, 0);
      basinOuter.receiveShadow = true;
      basinOuter.castShadow = true;
      fountainGroup.add(basinOuter);
      registerCollider(basinOuter);

      // Inner turquoise water surface
      const waterGeom = new THREE.CircleGeometry(6.2, 32);
      const waterMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.1,
        metalness: 0.8,
        transparent: true,
        opacity: 0.85,
      });
      const waterMesh = new THREE.Mesh(waterGeom, waterMat);
      waterMesh.rotation.x = -Math.PI * 0.5;
      waterMesh.position.set(0, 0.75, 0);
      fountainGroup.add(waterMesh);

      // Central sculpted fountain tier
      const fountainPedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 2.2, 1.8, 24),
        whitePlasterMat
      );
      fountainPedestal.position.set(0, 1.3, 0);
      fountainPedestal.castShadow = true;
      fountainGroup.add(fountainPedestal);

      const fountainTopBowl = new THREE.Mesh(
        new THREE.CylinderGeometry(2.8, 1.2, 0.6, 24),
        whitePlasterMat
      );
      fountainTopBowl.position.set(0, 2.2, 0);
      fountainTopBowl.castShadow = true;
      fountainGroup.add(fountainTopBowl);

      // Luminous centerpiece sphere with gentle water glow
      const fountainCore = new THREE.Mesh(
        new THREE.SphereGeometry(0.7, 16, 16),
        neonCyanMat
      );
      fountainCore.position.set(0, 2.8, 0);
      fountainGroup.add(fountainCore);

      // Soft blue fountain water light
      const fountainLight = new THREE.PointLight(0x38bdf8, 1.2, 16);
      fountainLight.position.set(0, 3.0, 0);
      fountainGroup.add(fountainLight);

      worldGroup.add(fountainGroup);
    }

    // Plaza Streetlamps with Warm Illuminating PointLights
    const lampPositions: [number, number][] = [
      [-18, -18], [18, -18], [-18, 18], [18, 18],
      [-26, 0], [26, 0], [0, -32], [0, 32]
    ];
    for (const [lx, lz] of lampPositions) {
      const lampGroup = new THREE.Group();
      lampGroup.position.set(lx, 0, lz);

      // Post
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.18, 4.2, 8),
        darkMetalMat
      );
      post.position.set(0, 2.1, 0);
      post.castShadow = true;
      lampGroup.add(post);
      registerCollider(post);

      // Lamp head lantern
      const lantern = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.6, 0.6),
        whitePlasterMat
      );
      lantern.position.set(0, 4.3, 0);
      lampGroup.add(lantern);

      // Bulb (emissive)
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 8, 8),
        new THREE.MeshStandardMaterial({
          color: 0xfff7ed,
          emissive: new THREE.Color(0xffedd5),
          emissiveIntensity: 2.2,
        })
      );
      bulb.position.set(0, 4.3, 0);
      lampGroup.add(bulb);

      // Point Light
      const pLight = new THREE.PointLight(0xffedd5, 1.4, 20);
      pLight.position.set(0, 4.2, 0);
      lampGroup.add(pLight);

      worldGroup.add(lampGroup);
    }

    // Plaza Park Benches & Decorative Planters
    const plazaBenches: [number, number, number][] = [
      [-12, -14, 0.4], [12, -14, -0.4], [-12, 14, 2.7], [12, 14, -2.7]
    ];
    for (const [bx, bz, rot] of plazaBenches) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.85), woodBenchMat);
      bench.position.set(bx, 0.45, bz);
      bench.rotation.y = rot;
      bench.castShadow = true;
      bench.receiveShadow = true;
      worldGroup.add(bench);
      registerCollider(bench);
    }

    // =========================================================================
    // 1b. CENTRAL PLAZA ARCHITECTURAL ENCLOSURE (PREVENT PORTAL BYPASS)
    // =========================================================================
    // Enclosed circular stone & petrol colonnade around plaza (r = 34.5)
    // Leaving an opening ONLY on the East side (angle ~ 0) for Remediation Walkway
    {
      const colonnadeCount = 24;
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x062c30, roughness: 0.45, metalness: 0.35 });
      const capMat = new THREE.MeshStandardMaterial({ color: 0xe5d4bb, roughness: 0.6, metalness: 0.05 });

      for (let i = 0; i < colonnadeCount; i++) {
        const theta = (i / colonnadeCount) * Math.PI * 2;
        const nextTheta = ((i + 1) / colonnadeCount) * Math.PI * 2;
        const midTheta = (theta + nextTheta) * 0.5;

        // Leave opening on East (+X, theta near 0 or 2*PI) for Remediation Hall walkway
        if (Math.cos(midTheta) > 0.94 && Math.abs(Math.sin(midTheta)) < 0.32) {
          continue;
        }

        const r = 34.4;
        const segLen = 2 * r * Math.sin(Math.PI / colonnadeCount) + 0.4;
        const segGroup = new THREE.Group();
        segGroup.position.set(Math.cos(midTheta) * r, 0, Math.sin(midTheta) * r);
        segGroup.rotation.y = -midTheta + Math.PI * 0.5;

        const wall = new THREE.Mesh(new THREE.BoxGeometry(segLen, 2.2, 0.9), wallMat);
        wall.position.set(0, 1.1, 0);
        wall.castShadow = true;
        wall.receiveShadow = true;
        segGroup.add(wall);
        registerCollider(wall);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.2, 0.35, 1.15), capMat);
        cap.position.set(0, 2.35, 0);
        segGroup.add(cap);

        // Ornamental column every 2nd segment
        if (i % 2 === 0) {
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 4.4, 12), capMat);
          pillar.position.set(segLen * 0.48, 2.2, 0);
          pillar.castShadow = true;
          segGroup.add(pillar);
        }

        worldGroup.add(segGroup);
      }

      // Regional Frontier Barriers at Z = -52 (UX border) and Z = +52 (UI border)
      // Ensures no player can walk across the open terrain to bypass the portals
      const uxFrontierWall = new THREE.Mesh(new THREE.BoxGeometry(220, 4.0, 2.5), wallMat);
      uxFrontierWall.position.set(0, 2.0, -51);
      worldGroup.add(uxFrontierWall);
      registerCollider(uxFrontierWall);

      const uiFrontierWall = new THREE.Mesh(new THREE.BoxGeometry(220, 4.0, 2.5), darkMetalMat);
      uiFrontierWall.position.set(0, 2.0, 51);
      worldGroup.add(uiFrontierWall);
      registerCollider(uiFrontierWall);
    }

    // Bilingual Interactive Plaza Information Kiosks (East & West)
    const buildInfoKiosk = (x: number, z: number, id: string, rotY: number) => {
      const kiosk = new THREE.Group();
      kiosk.position.set(x, 0, z);
      kiosk.rotation.y = rotY;

      const standGeom = new THREE.CylinderGeometry(0.35, 0.45, 1.2, 12);
      const stand = new THREE.Mesh(standGeom, architecturalSteelMat);
      stand.position.set(0, 0.6, 0);
      kiosk.add(stand);
      registerCollider(stand);

      const panelGeom = new THREE.BoxGeometry(1.4, 1.0, 0.1);
      const panelMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: new THREE.Color(0x0369a1),
        emissiveIntensity: 1.0,
      });
      const panel = new THREE.Mesh(panelGeom, panelMat);
      panel.rotation.x = -0.35;
      panel.position.set(0, 1.4, 0.1);
      kiosk.add(panel);

      interactiveNodes.push({
        id: `kiosk_info_${id}`,
        type: 'stage_station',
        position: new THREE.Vector3(x, 0, z),
        data: { infoType: 'hub_directory' },
        promptEn: 'View Central Hub World Directory [E]',
        promptAr: 'معاينة دليل البهو المركزي والعوالم [E]',
        interact: () => {},
      });

      worldGroup.add(kiosk);
    };

    buildInfoKiosk(-18, 0, 'west', Math.PI * 0.5);
    buildInfoKiosk(18, 0, 'east', -Math.PI * 0.5);

    // East Walkway connecting Central Plaza to Remediation Hall (X: 34 -> 120, Z: 0)
    {
      const eastWalkwayLength = 86;
      const eastWalkwayWidth = 6.0;
      const walkwayGeom = new THREE.BoxGeometry(eastWalkwayLength, 0.4, eastWalkwayWidth);
      const walkway = new THREE.Mesh(walkwayGeom, stonePathMat);
      walkway.position.set(34 + eastWalkwayLength * 0.5, -0.2, 0);
      walkway.receiveShadow = true;
      worldGroup.add(walkway);

      // Walkway Curbs & Illuminating Streetlamps
      for (let wx = 44; wx < 114; wx += 18) {
        for (const wz of [-3.4, 3.4]) {
          const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 3.8, 8), architecturalSteelMat);
          lamp.position.set(wx, 1.9, wz);
          lamp.castShadow = true;
          worldGroup.add(lamp);
          registerCollider(lamp);

          const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 8, 8),
            new THREE.MeshStandardMaterial({
              color: 0xffedd5,
              emissive: new THREE.Color(0xfde047),
              emissiveIntensity: 2.0,
            })
          );
          bulb.position.set(wx, 3.8, wz);
          worldGroup.add(bulb);
        }
      }
    }

    // =========================================================================
    // 1b. FORKED CEREMONIAL PORTAL AVENUES (Spawn (0,0,0) -> Left UX / Right UI)
    // =========================================================================
    const buildForkRoad = (targetX: number, targetZ: number, glowHex: number, trimMat: THREE.Material) => {
      const startX = targetX > 0 ? 2.5 : -2.5;
      const startZ = 6.0;
      const dx = targetX - startX;
      const dz = targetZ - startZ;
      const len = Math.hypot(dx, dz);
      const midX = (startX + targetX) * 0.5;
      const midZ = (startZ + targetZ) * 0.5;
      const angle = Math.atan2(dx, dz);

      const branchGroup = new THREE.Group();
      branchGroup.position.set(midX, 0, midZ);
      branchGroup.rotation.y = angle;

      // Ceremonial stone/asphalt avenue
      const roadSeg = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.16, len), roadMat);
      roadSeg.position.set(0, 0.04, 0);
      roadSeg.receiveShadow = true;
      branchGroup.add(roadSeg);

      // Architectural curbs
      const curbL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, len), trimMat);
      curbL.position.set(-3.3, 0.07, 0);
      curbL.receiveShadow = true;
      branchGroup.add(curbL);

      const curbR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, len), trimMat);
      curbR.position.set(3.3, 0.07, 0);
      curbR.receiveShadow = true;
      branchGroup.add(curbR);

      // Glowing directional center guide strip
      const guideMat = new THREE.MeshStandardMaterial({
        color: glowHex,
        emissive: glowHex,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      });
      const guideStrip = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.04, len - 1.5), guideMat);
      guideStrip.position.set(0, 0.13, 0);
      branchGroup.add(guideStrip);

      worldGroup.add(branchGroup);
    };

    buildForkRoad(-14, 26, 0xff4e00, stonePathMat);       // Left fork -> UX World Portal
    buildForkRoad(14, 26, 0x55ff00, architecturalSteelMat); // Right fork -> UI World Portal

    // =========================================================================
    // 2. MONUMENTAL WORLD PORTALS (UX & UI) + RETURN PORTALS
    // =========================================================================
    const uxPortal = buildMonumentalUxPortal(
      new THREE.Vector3(-14, 0, 26),
      new THREE.Vector3(0, 0, 0),
      portalTex,
      registerCollider,
      animatedObjects
    );
    worldGroup.add(uxPortal.group);

    const uiPortal = buildFuturisticUiPortal(
      new THREE.Vector3(14, 0, 26),
      new THREE.Vector3(0, 0, 0),
      portalTex,
      registerCollider,
      animatedObjects
    );
    worldGroup.add(uiPortal.group);

    // Return Portals placed at the entrance of each region
    const returnUxPortal = buildReturnPortal(
      'ux',
      new THREE.Vector3(0, 0, -58),
      new THREE.Vector3(0, 0, -120),
      portalTex,
      registerCollider,
      animatedObjects
    );
    worldGroup.add(returnUxPortal.group);

    const returnUiPortal = buildReturnPortal(
      'ui',
      new THREE.Vector3(0, 0, 58),
      new THREE.Vector3(0, 0, 120),
      portalTex,
      registerCollider,
      animatedObjects
    );
    worldGroup.add(returnUiPortal.group);

    // =========================================================================
    // WAYPOINT BEACON SYSTEM — Glowing vertical beams over the two portals
    // =========================================================================
    const buildBeacon = (pos: THREE.Vector3, color: THREE.Color, label: string) => {
      const beaconGroup = new THREE.Group();
      beaconGroup.position.copy(pos);
      beaconGroup.name = `Beacon_${label}`;

      const beamGeom = new THREE.CylinderGeometry(0.12, 0.6, 24, 8, 1, true);
      const beamMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const beam = new THREE.Mesh(beamGeom, beamMat);
      beam.position.y = 18;
      beaconGroup.add(beam);

      animatedObjects.push({
        update: (_delta, elapsed) => {
          const pulse = 0.7 + 0.3 * Math.sin(elapsed * 2.5);
          beamMat.opacity = pulse * 0.35;
          beaconGroup.rotation.y = elapsed * 0.4;
        },
      });

      worldGroup.add(beaconGroup);
    };

    buildBeacon(new THREE.Vector3(-14, 0, 26), new THREE.Color(0xff4e00), 'UX');
    buildBeacon(new THREE.Vector3(14, 0, 26), new THREE.Color(0x55ff00), 'UI');

    // =========================================================================
    // DYNAMIC IN-WORLD GROUND GUIDANCE & PATHWAY NAVIGATION SYSTEM
    // =========================================================================
    // 1. Forked UX Pathway chevrons (0,0,4) -> (-14,0,22)
    const uxGuideChevrons: THREE.Mesh[] = [];
    const uxChevGeom = new THREE.PlaneGeometry(1.4, 0.75);
    uxChevGeom.rotateX(-Math.PI * 0.5);

    for (let step = 1; step <= 5; step++) {
      const t = step / 6;
      const mat = new THREE.MeshStandardMaterial({
        color: 0xff4e00,
        emissive: new THREE.Color(0xff4e00),
        emissiveIntensity: 0.8,
        roughness: 0.3,
        metalness: 0.8,
      });
      const chev = new THREE.Mesh(uxChevGeom, mat);
      chev.position.set(-14 * t, 0.14, 3 + 23 * t);
      chev.rotation.y = Math.atan2(-14, 23);
      worldGroup.add(chev);
      uxGuideChevrons.push(chev);
    }

    // 2. Forked UI Pathway chevrons (0,0,4) -> (14,0,22)
    const uiGuideChevrons: THREE.Mesh[] = [];
    const uiChevGeom = new THREE.PlaneGeometry(1.4, 0.75);
    uiChevGeom.rotateX(-Math.PI * 0.5);

    for (let step = 1; step <= 5; step++) {
      const t = step / 6;
      const mat = new THREE.MeshStandardMaterial({
        color: 0x55ff00,
        emissive: new THREE.Color(0x55ff00),
        emissiveIntensity: 0.8,
        roughness: 0.3,
        metalness: 0.8,
      });
      const chev = new THREE.Mesh(uiChevGeom, mat);
      chev.position.set(14 * t, 0.14, 3 + 23 * t);
      chev.rotation.y = Math.atan2(14, 23);
      worldGroup.add(chev);
      uiGuideChevrons.push(chev);
    }

    // 3. East Remediation Hall Pathway (Running from Central Plaza X: 8 to Hall X: 112)
    const remGuideChevrons: THREE.Mesh[] = [];
    const remChevGeom = new THREE.PlaneGeometry(0.9, 1.6);
    remChevGeom.rotateX(-Math.PI * 0.5);

    for (let x = 8; x <= 112; x += 4.5) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: new THREE.Color(0xd97706),
        emissiveIntensity: 0.8,
        roughness: 0.3,
        metalness: 0.8,
      });
      const chev = new THREE.Mesh(remChevGeom, mat);
      chev.position.set(x, 0.03, 0);
      worldGroup.add(chev);
      remGuideChevrons.push(chev);
    }

    // Dynamic Pulsing Energy Wave traveling along ground guidance paths
    animatedObjects.push({
      update: (_delta, elapsed) => {
        // North UX emerald wave
        for (let i = 0; i < uxGuideChevrons.length; i++) {
          const z = uxGuideChevrons[i].position.z;
          const wave = Math.max(0, Math.sin(elapsed * 4.5 + z * 0.25));
          (uxGuideChevrons[i].material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + wave * 2.2;
        }

        // South UI cyan wave
        for (let i = 0; i < uiGuideChevrons.length; i++) {
          const z = uiGuideChevrons[i].position.z;
          const wave = Math.max(0, Math.sin(elapsed * 4.5 - z * 0.25));
          (uiGuideChevrons[i].material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + wave * 2.2;
        }

        // East Remediation amber wave
        for (let i = 0; i < remGuideChevrons.length; i++) {
          const x = remGuideChevrons[i].position.x;
          const wave = Math.max(0, Math.sin(elapsed * 4.5 - x * 0.2));
          (remGuideChevrons[i].material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + wave * 2.2;
        }
      },
    });

    // =========================================================================
    // 3. UX REGION â€” NATURAL MODERN CITY (Z: -50 to -220)
    // =========================================================================
    const uxTerrainWidth = 220;
    const uxTerrainLength = 180;
    const uxTerrainGeom = new THREE.PlaneGeometry(uxTerrainWidth, uxTerrainLength, 48, 48);
    uxTerrainGeom.rotateX(-Math.PI * 0.5);

    // Displace vertices to create gentle organic hills
    const posAttr = uxTerrainGeom.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      // Exclude main path corridor from hills
      if (Math.abs(vx) > 16) {
        const hill1 = Math.sin(vx * 0.05) * Math.cos(vz * 0.04) * 3.5;
        const hill2 = Math.sin(vx * 0.1 + vz * 0.08) * 1.5;
        posAttr.setY(i, hill1 + hill2);
      } else {
        posAttr.setY(i, -0.3);
      }
    }
    uxTerrainGeom.computeVertexNormals();

    const uxTerrainMat = new THREE.MeshStandardMaterial({
      color: 0x166534, // Rich meadow green
      roughness: 0.85,
      map: grassTex,
    });
    const uxTerrain = new THREE.Mesh(uxTerrainGeom, uxTerrainMat);
    uxTerrain.position.set(0, 0, -140);
    uxTerrain.receiveShadow = true;
    worldGroup.add(uxTerrain);

    // Electronic City Circuit Ground & Arrival Boulevard for UX World (Z: -52 to -198)
    {
      const uxElecFloorGeom = new THREE.PlaneGeometry(70, 148, 8, 8);
      uxElecFloorGeom.rotateX(-Math.PI * 0.5);
      const uxElecFloorMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.45,
        metalness: 0.45,
        map: uxCircuitFloor.texture,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: uxCircuitFloor.texture,
        emissiveIntensity: 0.35,
      });
      const uxElecFloor = new THREE.Mesh(uxElecFloorGeom, uxElecFloorMat);
      uxElecFloor.position.set(0, -0.22, -126);
      uxElecFloor.receiveShadow = true;
      worldGroup.add(uxElecFloor);

      // Helper to build paved avenue segment with curbs & theme-colored electronic strips
      const buildUxRoadSegment = (cx: number, cz: number, w: number, l: number, alongX = false) => {
        const len = alongX ? w : l;
        const wid = alongX ? l : w;
        const g = new THREE.Group();
        g.position.set(cx, -0.14, cz);
        if (alongX) g.rotation.y = Math.PI * 0.5;

        const deck = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.16, len), stonePathMat);
        deck.receiveShadow = true;
        g.add(deck);

        const curbL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, len), darkMetalMat);
        curbL.position.set(-wid * 0.5 - 0.22, 0.04, 0);
        g.add(curbL);

        const curbR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, len), darkMetalMat);
        curbR.position.set(wid * 0.5 + 0.22, 0.04, 0);
        g.add(curbR);

        const stripMat = createThemeStripMat(1.5);
        const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, len - 1), stripMat);
        stripL.position.set(-wid * 0.5 + 0.35, 0.09, 0);
        g.add(stripL);

        const stripR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, len - 1), stripMat);
        stripR.position.set(wid * 0.5 - 0.35, 0.09, 0);
        g.add(stripR);

        const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, len - 1), stripMat);
        centerLine.position.set(0, 0.09, 0);
        g.add(centerLine);

        worldGroup.add(g);
      };

      // Main UX Arrival Boulevard (from Return Portal z=-58 through Arrival z=-72 to Stage 5 z=-182)
      buildUxRoadSegment(0, -119, 8.5, 126, false);

      // Arrival Pad at (0, 0, -72)
      const uxArrivalPad = new THREE.Mesh(
        new THREE.CylinderGeometry(7.2, 7.6, 0.18, 32),
        darkMetalMat
      );
      uxArrivalPad.position.set(0, -0.12, -72);
      uxArrivalPad.receiveShadow = true;
      worldGroup.add(uxArrivalPad);

      const uxArrivalRing = new THREE.Mesh(
        new THREE.RingGeometry(5.6, 6.2, 32),
        createThemeStripMat(1.8)
      );
      uxArrivalRing.rotation.x = -Math.PI * 0.5;
      uxArrivalRing.position.set(0, -0.02, -72);
      worldGroup.add(uxArrivalRing);

      // Side walkways starting cleanly from main avenue edge (x = ±4.25) to UX stations
      buildUxRoadSegment(-12.125, -112, 15.75, 4.4, true); // Stage 2 (-20, -112)
      buildUxRoadSegment(12.125, -132, 15.75, 4.4, true);  // Stage 3 (20, -132)
      buildUxRoadSegment(-12.125, -154, 15.75, 4.4, true); // Stage 4 (-20, -154)
    }

    // Flowing River with Water Shader
    const riverGeom = new THREE.PlaneGeometry(18, 140, 24, 24);
    riverGeom.rotateX(-Math.PI * 0.5);
    const riverMat = createWaterMaterial();
    const river = new THREE.Mesh(riverGeom, riverMat);
    river.position.set(38, -0.15, -140);
    worldGroup.add(river);

    animatedObjects.push({
      update: (delta, elapsed) => {
        riverMat.uniforms.uTime.value = elapsed;
      },
    });

    // Modern Glass Architecture: UX Research Pavilion
    const buildModernBuilding = (x: number, z: number, w: number, h: number, d: number, name: string) => {
      const building = new THREE.Group();
      building.position.set(x, 0, z);
      building.name = name;

      // Base podium
      const podiumGeom = new THREE.BoxGeometry(w + 4, 1.0, d + 4);
      const podium = new THREE.Mesh(podiumGeom, whitePlasterMat);
      podium.position.set(0, 0.5, 0);
      podium.receiveShadow = true;
      building.add(podium);
      registerCollider(podium);

      // Steel pillars
      const pillarGeom = new THREE.CylinderGeometry(0.3, 0.3, h, 8);
      for (const px of [-w * 0.45, w * 0.45]) {
        for (const pz of [-d * 0.45, d * 0.45]) {
          const pillar = new THREE.Mesh(pillarGeom, darkMetalMat);
          pillar.position.set(px, h * 0.5 + 1.0, pz);
          pillar.castShadow = true;
          building.add(pillar);
        }
      }

      // Glass Curtain Walls
      const glassGeom = new THREE.BoxGeometry(w, h - 0.5, d);
      const glassBuilding = new THREE.Mesh(glassGeom, glassMat);
      glassBuilding.position.set(0, h * 0.5 + 1.0, 0);
      building.add(glassBuilding);
      registerCollider(glassBuilding);

      // Overhanging Roof with Solar Panels
      const roofGeom = new THREE.BoxGeometry(w + 3, 0.8, d + 3);
      const roof = new THREE.Mesh(roofGeom, darkMetalMat);
      roof.position.set(0, h + 1.4, 0);
      roof.castShadow = true;
      building.add(roof);

      worldGroup.add(building);
      return building;
    };

    // 3 UX Modern Buildings
    buildModernBuilding(-35, -95, 24, 12, 18, 'UX_Research_Pavilion');
    buildModernBuilding(45, -110, 20, 16, 22, 'UX_Civic_Library');
    buildModernBuilding(-40, -155, 26, 14, 20, 'UX_Human_Factors_Center');

    // =========================================================================
    // 3b. WOODEN RIVER FOOTBRIDGE & UX EMPATHY GARDEN WITH PERGOLA
    // =========================================================================
    // Wooden River Footbridge (Crossing the river at X: 38, Z: -140)
    {
      const bridgeGroup = new THREE.Group();
      bridgeGroup.position.set(38, 0, -140);
      bridgeGroup.name = 'UX_River_Footbridge';

      // Arched wooden deck
      const deckGeom = new THREE.BoxGeometry(22, 0.45, 4.5);
      const deck = new THREE.Mesh(deckGeom, woodBenchMat);
      deck.position.set(0, 0.4, 0);
      deck.receiveShadow = true;
      bridgeGroup.add(deck);
      registerCollider(deck);

      // Wooden Safety Railings
      const railGeom = new THREE.BoxGeometry(22, 1.1, 0.18);
      const railFront = new THREE.Mesh(railGeom, woodBenchMat);
      railFront.position.set(0, 1.1, -2.15);
      bridgeGroup.add(railFront);
      registerCollider(railFront);

      const railBack = new THREE.Mesh(railGeom, woodBenchMat);
      railBack.position.set(0, 1.1, 2.15);
      bridgeGroup.add(railBack);
      registerCollider(railBack);

      // Stone bridge abutments on both riverbanks
      const abutmentGeom = new THREE.BoxGeometry(2.5, 0.9, 5.0);
      const abutmentL = new THREE.Mesh(abutmentGeom, stonePathMat);
      abutmentL.position.set(-11, 0.15, 0);
      bridgeGroup.add(abutmentL);
      registerCollider(abutmentL);

      const abutmentR = new THREE.Mesh(abutmentGeom, stonePathMat);
      abutmentR.position.set(11, 0.15, 0);
      bridgeGroup.add(abutmentR);
      registerCollider(abutmentR);

      worldGroup.add(bridgeGroup);
    }

    // UX Empathy Garden & Wooden Pergola (X: -26, Z: -75)
    {
      const pergolaGroup = new THREE.Group();
      pergolaGroup.position.set(-26, 0, -75);
      pergolaGroup.name = 'UX_Empathy_Pergola';

      // Stone paved garden circle
      const gardenFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(8.5, 8.8, 0.35, 24),
        stonePathMat
      );
      gardenFloor.position.set(0, 0.15, 0);
      gardenFloor.receiveShadow = true;
      pergolaGroup.add(gardenFloor);

      // Pergola Support Columns (6 cedar wood posts)
      const postGeom = new THREE.CylinderGeometry(0.2, 0.22, 3.6, 8);
      const postAngles = [0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, (4 * Math.PI) / 3, (5 * Math.PI) / 3];
      for (const ang of postAngles) {
        const px = Math.cos(ang) * 6.5;
        const pz = Math.sin(ang) * 6.5;
        const post = new THREE.Mesh(postGeom, woodBenchMat);
        post.position.set(px, 1.8, pz);
        post.castShadow = true;
        pergolaGroup.add(post);
        registerCollider(post);
      }

      // Wooden Roof Rafter Beams
      const beamRingGeom = new THREE.TorusGeometry(6.5, 0.15, 8, 24);
      const beamRing = new THREE.Mesh(beamRingGeom, woodBenchMat);
      beamRing.rotation.x = Math.PI * 0.5;
      beamRing.position.set(0, 3.6, 0);
      pergolaGroup.add(beamRing);

      // Central Garden Planter & Fountain
      const planter = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.2, 0.7, 16), stonePathMat);
      planter.position.set(0, 0.45, 0);
      pergolaGroup.add(planter);
      registerCollider(planter);

      const flowers = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 10), foliageMat);
      flowers.position.set(0, 0.9, 0);
      pergolaGroup.add(flowers);

      // Teak garden benches inside pergola
      for (const bAng of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 0.8), woodBenchMat);
        bench.position.set(Math.cos(bAng) * 4.5, 0.45, Math.sin(bAng) * 4.5);
        bench.rotation.y = -bAng + Math.PI * 0.5;
        bench.castShadow = true;
        pergolaGroup.add(bench);
        registerCollider(bench);
      }

      // Interactive Persona Exhibition Stand
      const personaStand = new THREE.Group();
      personaStand.position.set(0, 0.8, -2.5);
      const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.1, 8), architecturalSteelMat);
      standPole.position.set(0, 0.55, 0);
      personaStand.add(standPole);

      const displayScreen = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.08), neonCyanMat);
      displayScreen.position.set(0, 1.2, 0);
      displayScreen.rotation.x = -0.25;
      personaStand.add(displayScreen);
      pergolaGroup.add(personaStand);

      interactiveNodes.push({
        id: 'station_ux_persona',
        type: 'stage_station',
        position: new THREE.Vector3(-26, 0, -77.5),
        data: { path: 'ux', stageNumber: 1, stationType: 'persona_empathy_map' },
        promptEn: 'Inspect UX Persona Profile Stand [E]',
        promptAr: 'اضغط E لبدء الدرس (ملفات المستخدمين)',
        interact: () => {},
      });

      worldGroup.add(pergolaGroup);
    }

    // (Removed UX_Usability_Testing_Pavilion — raised platform was inaccessible;
    //  Stage 5 learning station at (0, -176) already serves usability testing content.)

    // (Removed obstructive UX_Enterable_Design_Lab from central avenue; Stage 1-5 holographic stations serve UX lessons along the road.)

    // 5 Connected UX Learning Stations (Stages 1-5 along UX Natural City)
    const uxStationCoords: [number, number, number][] = [
      [0, -92, 0],       // Stage 1: Facing arrival point (0, 0, -72)
      [-20, -112, 0.3],  // Stage 2
      [20, -132, -0.3],  // Stage 3
      [-20, -154, 0.25], // Stage 4
      [0, -176, 0],      // Stage 5
    ];
    UX_STAGES.forEach((stage, idx) => {
      const [sx, sz, srot] = uxStationCoords[idx] || [0, -92 - idx * 20, 0];
      const pos = new THREE.Vector3(sx, 0, sz);
      const { group, handle } = buildLearningStation('ux', stage, pos, srot, registerCollider, animatedObjects);
      worldGroup.add(group);
      stationHandles.push(handle);
      interactiveNodes.push({
        id: `station_ux_${stage.stageNumber}`,
        type: 'stage_station',
        position: pos,
        data: { path: 'ux', stageNumber: stage.stageNumber },
        promptEn: `Press E to Start Lesson: ${stage.titleEn}`,
        promptAr: `اضغط E لبدء الدرس`,
        interact: () => handle.playInteractPulse(),
      });
    });

    // Organic Trees, Bushes & Ergonomic Benches
    const treePositions = [
      [-16, -65], [16, -70], [-22, -80], [25, -90],
      [-18, -115], [20, -130], [-25, -150], [18, -165],
      [-30, -180], [28, -185], [0, -195], [-12, -135],
      [14, -145], [-28, -100], [28, -75]
    ];
    for (let idx = 0; idx < treePositions.length; idx++) {
      const [tx, tz] = treePositions[idx];
      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);

      const isPine = idx % 3 === 0;

      if (isPine) {
        // Conical Evergreen Pine
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.25, 0.45, 3.5, 8),
          barkMat
        );
        trunk.position.set(0, 1.75, 0);
        trunk.castShadow = true;
        tree.add(trunk);
        registerCollider(trunk);

        for (let t = 0; t < 3; t++) {
          const cone = new THREE.Mesh(
            new THREE.ConeGeometry(2.4 - t * 0.5, 2.2, 8),
            foliageDarkMat
          );
          cone.position.set(0, 3.0 + t * 1.4, 0);
          cone.castShadow = true;
          tree.add(cone);
        }
      } else {
        // Broadleaf Deciduous Tree with Layered Canopies
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35, 0.55, 4.2, 8),
          barkMat
        );
        trunk.position.set(0, 2.1, 0);
        trunk.castShadow = true;
        tree.add(trunk);
        registerCollider(trunk);

        // Multi-cluster natural foliage
        const canopyOffsets = [
          [0, 4.8, 0, 2.2],
          [0.9, 5.4, 0.5, 1.8],
          [-0.8, 5.2, -0.6, 1.7],
          [0, 6.4, 0, 1.5],
        ];
        for (const [cx, cy, cz, rad] of canopyOffsets) {
          const foliage = new THREE.Mesh(
            new THREE.DodecahedronGeometry(rad, 1),
            idx % 2 === 0 ? foliageMat : foliageDarkMat
          );
          foliage.position.set(cx, cy, cz);
          foliage.castShadow = true;
          tree.add(foliage);
        }
      }

      worldGroup.add(tree);
    }

    // Public Park Benches & Streetlamps along UX promenade
    const benchPositions = [
      [-8, -75], [8, -85], [-8, -105], [8, -145], [-8, -165]
    ];
    for (const [bx, bz] of benchPositions) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.85), woodBenchMat);
      bench.position.set(bx, 0.45, bz);
      bench.castShadow = true;
      bench.receiveShadow = true;
      worldGroup.add(bench);
      registerCollider(bench);

      // Warm street lamp next to bench
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.0, 8), architecturalSteelMat);
      lamp.position.set(bx > 0 ? bx + 1.8 : bx - 1.8, 2.0, bz);
      lamp.castShadow = true;
      worldGroup.add(lamp);
    }

    // =========================================================================
    // 4. UI REGION — FUTURISTIC TECH CITY (Z: 50 to 220)
    // =========================================================================
    // Theme-synchronized Electronic City Circuit Floor
    const uiFloorGeom = new THREE.PlaneGeometry(220, 180, 24, 24);
    uiFloorGeom.rotateX(-Math.PI * 0.5);
    const uiFloorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.55,
      map: uiCircuitFloor.texture,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: uiCircuitFloor.texture,
      emissiveIntensity: 0.48,
    });
    const uiFloor = new THREE.Mesh(uiFloorGeom, uiFloorMat);
    uiFloor.position.set(0, -0.28, 140);
    uiFloor.receiveShadow = true;
    worldGroup.add(uiFloor);

    // UI Arrival Boulevard, Electronic Road Network & Arrival Platform
    {
      const buildUiRoadSegment = (cx: number, cz: number, w: number, l: number, alongX = false) => {
        const len = alongX ? w : l;
        const wid = alongX ? l : w;
        const g = new THREE.Group();
        g.position.set(cx, -0.18, cz);
        if (alongX) g.rotation.y = Math.PI * 0.5;

        const deck = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.16, len), roadMat);
        deck.receiveShadow = true;
        g.add(deck);

        const curbL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, len), architecturalSteelMat);
        curbL.position.set(-wid * 0.5 - 0.22, 0.04, 0);
        g.add(curbL);

        const curbR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, len), architecturalSteelMat);
        curbR.position.set(wid * 0.5 + 0.22, 0.04, 0);
        g.add(curbR);

        const stripMat = createThemeStripMat(1.8);
        const stripL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, len - 1), stripMat);
        stripL.position.set(-wid * 0.5 + 0.35, 0.09, 0);
        g.add(stripL);

        const stripR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, len - 1), stripMat);
        stripR.position.set(wid * 0.5 - 0.35, 0.09, 0);
        g.add(stripR);

        const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, len - 1), stripMat);
        centerLine.position.set(0, 0.09, 0);
        g.add(centerLine);

        worldGroup.add(g);
      };

      // Main UI Arrival Boulevard (from Return Portal z=58 through Arrival z=72 to Stage 5 z=190)
      buildUiRoadSegment(0, 124, 9.2, 134, false);

      // Arrival Pad at (0, 0, 72)
      const uiArrivalPad = new THREE.Mesh(
        new THREE.CylinderGeometry(7.5, 8.0, 0.18, 32),
        darkMetalMat
      );
      uiArrivalPad.position.set(0, -0.15, 72);
      uiArrivalPad.receiveShadow = true;
      worldGroup.add(uiArrivalPad);

      const uiArrivalRing = new THREE.Mesh(
        new THREE.RingGeometry(5.8, 6.4, 32),
        createThemeStripMat(2.0)
      );
      uiArrivalRing.rotation.x = -Math.PI * 0.5;
      uiArrivalRing.position.set(0, -0.05, 72);
      worldGroup.add(uiArrivalRing);

      // Side Cyber Walkways starting cleanly from main avenue edge (x = ±4.6) to UI stations & Dome
      buildUiRoadSegment(-11.3, 128, 13.4, 4.4, true);  // Stage 2 (-18, 128)
      buildUiRoadSegment(11.3, 144, 13.4, 4.4, true);   // Stage 3 (18, 144)
      buildUiRoadSegment(-11.3, 164, 13.4, 4.4, true);  // Stage 4 (-18, 164)
      buildUiRoadSegment(-14.0, 145, 18.8, 4.0, true);  // Color Harmony Dome (-32, 145)
    }

    // Realistic Futuristic Skyscrapers with Architectural Cladding & Lit Windows
    const buildSkyscraper = (
      x: number,
      z: number,
      w: number,
      h: number,
      d: number,
      neonColor: THREE.Color
    ) => {
      const tower = new THREE.Group();
      tower.position.set(x, 0, z);

      // Tower Core (Architectural titanium / metallic composite)
      const towerGeom = new THREE.BoxGeometry(w, h, d);
      const towerMat = new THREE.MeshStandardMaterial({
        color: 0x64748b, // Architectural steel cladding
        roughness: 0.35,
        metalness: 0.65,
      });
      const towerMesh = new THREE.Mesh(towerGeom, towerMat);
      towerMesh.position.set(0, h * 0.5, 0);
      towerMesh.castShadow = true;
      towerMesh.receiveShadow = true;
      tower.add(towerMesh);
      registerCollider(towerMesh);

      // Vertical Neon Light Conduit Strips
      const neonStripGeom = new THREE.BoxGeometry(0.25, h, 0.25);
      const neonStripMat = new THREE.MeshStandardMaterial({
        color: neonColor,
        emissive: neonColor,
        emissiveIntensity: 2.5,
      });

      for (const cx of [-w * 0.5, w * 0.5]) {
        for (const cz of [-d * 0.5, d * 0.5]) {
          const strip = new THREE.Mesh(neonStripGeom, neonStripMat);
          strip.position.set(cx, h * 0.5, cz);
          tower.add(strip);
        }
      }

      // Lit Office Window Bands
      const windowBandMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: new THREE.Color(0x38bdf8),
        emissiveIntensity: 0.85,
        roughness: 0.1,
      });
      const windowBandGeom = new THREE.BoxGeometry(w + 0.15, 0.6, d + 0.15);
      for (let y = 6; y < h - 4; y += 6) {
        const band = new THREE.Mesh(windowBandGeom, windowBandMat);
        band.position.set(0, y, 0);
        tower.add(band);
      }

      // Rooftop Communications Spire with Red Warning Beacon
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.3, 10, 8),
        architecturalSteelMat
      );
      spire.position.set(0, h + 5.0, 0);
      tower.add(spire);

      const beaconLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 8, 8),
        new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: new THREE.Color(0xef4444),
          emissiveIntensity: 2.5,
        })
      );
      beaconLight.position.set(0, h + 10.0, 0);
      tower.add(beaconLight);

      worldGroup.add(tower);
      return tower;
    };

    // 8 Majestic Futuristic Skyscrapers
    buildSkyscraper(-40, 85, 22, 65, 22, new THREE.Color(0x00f0ff));
    buildSkyscraper(40, 95, 26, 75, 26, new THREE.Color(0xff007f));
    buildSkyscraper(-50, 135, 28, 90, 24, new THREE.Color(0x8b5cf6));
    buildSkyscraper(50, 140, 24, 82, 28, new THREE.Color(0x00f0ff));
    buildSkyscraper(-35, 175, 20, 60, 20, new THREE.Color(0xff007f));
    buildSkyscraper(38, 185, 22, 70, 22, new THREE.Color(0x00f0ff));
    buildSkyscraper(-55, 205, 30, 85, 30, new THREE.Color(0x38bdf8));
    buildSkyscraper(55, 210, 28, 88, 28, new THREE.Color(0xd946ef));

    // Futuristic Street Lighting along UI Boulevard
    const uiLampPositions: [number, number][] = [
      [-10, 65], [10, 65], [-10, 90], [10, 90],
      [-10, 130], [10, 130], [-10, 165], [10, 165]
    ];
    for (const [lx, lz] of uiLampPositions) {
      const lamp = new THREE.Group();
      lamp.position.set(lx, 0, lz);

      // Angled cybernetic pole
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 5.0, 8), architecturalSteelMat);
      pole.position.set(0, 2.5, 0);
      pole.castShadow = true;
      lamp.add(pole);
      registerCollider(pole);

      // Luminous theme-colored luminaire
      const lampHeadMat = createThemeStripMat(2.0);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.4), lampHeadMat);
      head.position.set(lx > 0 ? -0.4 : 0.4, 5.0, 0);
      lamp.add(head);

      const pLight = new THREE.PointLight(getThemeAccentHex(currentTheme), 1.2, 16);
      pLight.position.set(lx > 0 ? -0.4 : 0.4, 4.8, 0);
      themePointLights.push(pLight);
      lamp.add(pLight);

      worldGroup.add(lamp);
    }

    // Elevated Skybridge across Highway (Z: 110, Y: 12)
    const skybridgeGeom = new THREE.BoxGeometry(60, 4, 8);
    const skybridge = new THREE.Mesh(skybridgeGeom, glassMat);
    skybridge.position.set(0, 12, 110);
    worldGroup.add(skybridge);
    registerCollider(skybridge);

    // 5 Connected UI Holographic Learning Stations (Stages 1-5 along UI Metropolis)
    // Replaces the old cyan rectangular block & black pedestal at (0, 0, 110)
    const uiStationCoords: [number, number, number][] = [
      [0, 110, Math.PI],       // Stage 1: Metropolis Center facing arrival (0, 0, 72)
      [-18, 128, Math.PI - 0.3], // Stage 2
      [18, 144, Math.PI + 0.3],  // Stage 3
      [-18, 164, Math.PI - 0.25],// Stage 4
      [0, 184, Math.PI],         // Stage 5
    ];
    UI_STAGES.forEach((stage, idx) => {
      const [sx, sz, srot] = uiStationCoords[idx] || [0, 110 + idx * 18, Math.PI];
      const pos = new THREE.Vector3(sx, 0, sz);
      const { group, handle } = buildLearningStation('ui', stage, pos, srot, registerCollider, animatedObjects);
      worldGroup.add(group);
      stationHandles.push(handle);
      interactiveNodes.push({
        id: `station_ui_${stage.stageNumber}`,
        type: 'stage_station',
        position: pos,
        data: { path: 'ui', stageNumber: stage.stageNumber },
        promptEn: `Press E to Start Lesson: ${stage.titleEn}`,
        promptAr: `اضغط E لبدء الدرس`,
        interact: () => handle.playInteractPulse(),
      });
    });

    // =========================================================================
    // 4b. COLOR HARMONY DOME & TYPOGRAPHY ARCADE LANDMARKS
    // =========================================================================
    // UI Color Harmony Geodesic Dome (X: -32, Z: 145)
    {
      const domeGroup = new THREE.Group();
      domeGroup.position.set(-32, 0, 145);
      domeGroup.name = 'UI_Color_Harmony_Dome';

      // Circular high-tech platform
      const domeFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(9.0, 9.5, 0.45, 24),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.7 })
      );
      domeFloor.position.set(0, 0.22, 0);
      domeGroup.add(domeFloor);
      registerCollider(domeFloor);

      // Geodesic Glass Dome (Demonstrating 60-30-10 Rule)
      const domeGeom = new THREE.SphereGeometry(8.5, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const domeMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transmission: 0.82,
        transparent: true,
        opacity: 0.85,
        roughness: 0.1,
        metalness: 0.2,
      });
      const dome = new THREE.Mesh(domeGeom, domeMat);
      dome.position.set(0, 0.45, 0);
      domeGroup.add(dome);

      // 60-30-10 Color Rings on the Floor
      // 60% Dominant Ring
      const ring60 = new THREE.Mesh(
        new THREE.RingGeometry(5.2, 7.8, 32),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
      );
      ring60.rotation.x = -Math.PI * 0.5;
      ring60.position.set(0, 0.46, 0);
      domeGroup.add(ring60);

      // 30% Secondary Ring
      const ring30 = new THREE.Mesh(
        new THREE.RingGeometry(2.8, 5.0, 32),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, emissive: new THREE.Color(0x0369a1), emissiveIntensity: 0.6 })
      );
      ring30.rotation.x = -Math.PI * 0.5;
      ring30.position.set(0, 0.47, 0);
      domeGroup.add(ring30);

      // 10% Accent Core
      const ring10 = new THREE.Mesh(
        new THREE.CircleGeometry(2.6, 32),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, emissive: new THREE.Color(0xd97706), emissiveIntensity: 1.2 })
      );
      ring10.rotation.x = -Math.PI * 0.5;
      ring10.position.set(0, 0.48, 0);
      domeGroup.add(ring10);

      // Central Color Spectrum Holo-Prism
      const prismGeom = new THREE.OctahedronGeometry(1.2, 0);
      const prismMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: new THREE.Color(0xf59e0b),
        emissiveIntensity: 1.8,
        metalness: 0.8,
        roughness: 0.2,
      });
      const prism = new THREE.Mesh(prismGeom, prismMat);
      prism.position.set(0, 2.4, 0);
      domeGroup.add(prism);

      animatedObjects.push({
        update: (delta, elapsed) => {
          prism.rotation.y += delta * 1.5;
          prism.rotation.x += delta * 0.8;
          prism.position.y = 2.4 + Math.sin(elapsed * 2.0) * 0.2;
        },
      });

      // Interactive Color Station Terminal
      interactiveNodes.push({
        id: 'station_ui_color',
        type: 'stage_station',
        position: new THREE.Vector3(-32, 0, 145),
        data: { path: 'ui', stageNumber: 1, stationType: 'color_harmony_60_30_10' },
        promptEn: 'Inspect 60-30-10 Color Harmony Terminal [E]',
        promptAr: 'اضغط E لبدء الدرس (الألوان 60-30-10)',
        interact: () => {},
      });

      worldGroup.add(domeGroup);
    }

    // UI Typography Arcade & Hierarchy Matrix Towers (X: 32, Z: 125)
    {
      const arcadeGroup = new THREE.Group();
      arcadeGroup.position.set(32, 0, 125);
      arcadeGroup.name = 'UI_Typography_Arcade';

      // Twin Illuminated Typography Towers
      for (const tox of [-4.5, 4.5]) {
        const pylon = new THREE.Group();
        pylon.position.set(tox, 0, 0);

        const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 2.4), darkMetalMat);
        base.position.set(0, 0.4, 0);
        pylon.add(base);
        registerCollider(base);

        const towerBody = new THREE.Mesh(new THREE.BoxGeometry(1.8, 9.0, 1.8), glassMat);
        towerBody.position.set(0, 5.3, 0);
        pylon.add(towerBody);
        registerCollider(towerBody);

        // Holographic Typographic Level Indicators (H1, H2, Body, Caption)
        for (let l = 0; l < 4; l++) {
          const band = new THREE.Mesh(
            new THREE.BoxGeometry(2.0, 0.4, 2.0),
            new THREE.MeshStandardMaterial({
              color: 0x00f0ff,
              emissive: new THREE.Color(0x0284c7),
              emissiveIntensity: 1.5 + l * 0.4,
            })
          );
          band.position.set(0, 2.5 + l * 2.0, 0);
          pylon.add(band);
        }

        arcadeGroup.add(pylon);
      }

      // Connecting Top Archway
      const bridgeLintel = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.0, 2.0), architecturalSteelMat);
      bridgeLintel.position.set(0, 10.2, 0);
      arcadeGroup.add(bridgeLintel);

      // Central Interactive Typography Console
      const consoleMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.1, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
      );
      consoleMesh.position.set(0, 0.55, 0);
      arcadeGroup.add(consoleMesh);
      registerCollider(consoleMesh);

      const typoScreen = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.9, 0.08),
        new THREE.MeshStandardMaterial({
          color: 0xff007f,
          emissive: new THREE.Color(0xbe185d),
          emissiveIntensity: 1.4,
        })
      );
      typoScreen.position.set(0, 1.4, 0);
      arcadeGroup.add(typoScreen);

      interactiveNodes.push({
        id: 'station_ui_typography',
        type: 'stage_station',
        position: new THREE.Vector3(32, 0, 125),
        data: { path: 'ui', stageNumber: 2, stationType: 'visual_hierarchy_typography' },
        promptEn: 'Inspect Visual Hierarchy & Typography Terminal [E]',
        promptAr: 'اضغط E لبدء الدرس (التدرج البصري)',
        interact: () => {},
      });

      worldGroup.add(arcadeGroup);
    }

    // =========================================================================
    // 5. REMEDIATION HALL (Dedicated 3D Classroom for Virtual Teacher)
    // =========================================================================
    // Located at an accessible off-hub sector: (120, 0, 0)
    const remediationGroup = new THREE.Group();
    remediationGroup.position.set(120, 0, 0);
    remediationGroup.name = 'Remediation_Hall';

    // Circular Amphitheater Floor
    const remFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(18, 19, 0.6, 32),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    remFloor.position.set(0, 0.3, 0);
    remediationGroup.add(remFloor);

    // Tiered Circular Amphitheater Steps & Student Desks
    for (let tier = 1; tier <= 3; tier++) {
      const stepGeom = new THREE.TorusGeometry(8 + tier * 2.5, 0.5, 12, 32, Math.PI * 1.2);
      const stepMesh = new THREE.Mesh(stepGeom, darkMetalMat);
      stepMesh.rotation.x = Math.PI * 0.5;
      stepMesh.rotation.z = Math.PI * 0.4;
      stepMesh.position.set(0, tier * 0.45, 0);
      remediationGroup.add(stepMesh);

      // Student Study Desks with Holographic Notebook Terminals
      for (let s = -2; s <= 2; s++) {
        const angle = Math.PI * 0.5 + s * 0.35;
        const deskRadius = 8 + tier * 2.5;
        const dx = Math.cos(angle) * deskRadius;
        const dz = Math.sin(angle) * deskRadius;

        const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 0.6), architecturalSteelMat);
        desk.position.set(dx, tier * 0.45 + 0.35, dz);
        desk.rotation.y = -angle + Math.PI * 0.5;
        remediationGroup.add(desk);
        registerCollider(desk);

        // Holographic student study tablet
        const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.4), neonCyanMat);
        tablet.position.set(dx, tier * 0.45 + 0.72, dz);
        tablet.rotation.y = -angle + Math.PI * 0.5;
        remediationGroup.add(tablet);
      }
    }

    // Teacher Presentation Podium
    const podium = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.2, 1.4), darkMetalMat);
    podium.position.set(0, 0.9, -4);
    remediationGroup.add(podium);
    registerCollider(podium);

    // Educator Workstation Laptop
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.4), darkMetalMat);
    laptopBase.position.set(0, 1.52, -4);
    remediationGroup.add(laptopBase);

    const laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.02), neonCyanMat);
    laptopScreen.position.set(0, 1.72, -4.18);
    remediationGroup.add(laptopScreen);

    // Interactive Teacher Consultation Terminal
    interactiveNodes.push({
      id: 'station_remediation_teacher',
      type: 'remediation_station',
      position: new THREE.Vector3(120, 0, -2.5),
      data: { teacherId: 'rayan_remediation' },
      promptEn: 'Consult Professor Rayan - Virtual Educator [E]',
      promptAr: 'استشارة المعلم الافتراضي (بروفيسور ريان) [E]',
      interact: () => {},
    });

    // Giant Curved Holographic Concept Blackboard
    const boardGeom = new THREE.CylinderGeometry(12, 12, 6, 24, 1, true, Math.PI * 0.7, Math.PI * 0.6);
    const boardMat = createHologramMaterial({
      color: new THREE.Color(0x38bdf8),
      scanlineDensity: 30.0,
      fresnelPower: 2.0,
    });
    const board = new THREE.Mesh(boardGeom, boardMat);
    board.position.set(0, 4.5, 2);
    remediationGroup.add(board);

    animatedObjects.push({
      update: (delta, elapsed) => {
        boardMat.uniforms.uTime.value = elapsed;
      },
    });

    worldGroup.add(remediationGroup);

    // =========================================================================
    // 6. COLLECTIBLE TREASURE CHESTS (Common, Rare, Legendary)
    // =========================================================================
    const buildChest = (
      id: string,
      rarity: ChestRarity,
      pos: THREE.Vector3
    ) => {
      const chestGroup = new THREE.Group();
      chestGroup.position.copy(pos);
      chestGroup.name = `Chest_${id}_${rarity}`;

      let baseColor = 0x78350f;
      let trimColor = 0xd97706;
      let emissiveColor = 0x000000;

      if (rarity === 'rare') {
        baseColor = 0x0f172a;
        trimColor = 0x0284c7;
        emissiveColor = 0x0369a1;
      } else if (rarity === 'legendary') {
        baseColor = 0x4c0519;
        trimColor = 0xf59e0b;
        emissiveColor = 0x8b5cf6;
      }

      const chestMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.5,
      });
      const trimMat = new THREE.MeshStandardMaterial({
        color: trimColor,
        emissive: new THREE.Color(emissiveColor),
        emissiveIntensity: rarity === 'common' ? 0.0 : 0.8,
        metalness: 0.8,
        roughness: 0.2,
      });

      // Chest Base
      const baseGeom = new THREE.BoxGeometry(1.2, 0.7, 0.9);
      const baseMesh = new THREE.Mesh(baseGeom, chestMat);
      baseMesh.position.set(0, 0.35, 0);
      baseMesh.castShadow = true;
      chestGroup.add(baseMesh);

      // Chest Lid (Pivots open on interaction)
      const lidGeom = new THREE.CylinderGeometry(0.46, 0.46, 1.22, 16, 1, false, 0, Math.PI);
      lidGeom.rotateZ(Math.PI * 0.5);
      const lidMesh = new THREE.Mesh(lidGeom, trimMat);
      lidMesh.position.set(0, 0.7, 0);
      lidMesh.castShadow = true;
      chestGroup.add(lidMesh);

      // Lock Emblem
      const lockGeom = new THREE.BoxGeometry(0.2, 0.25, 0.1);
      const lock = new THREE.Mesh(lockGeom, trimMat);
      lock.position.set(0, 0.6, 0.46);
      chestGroup.add(lock);

      worldGroup.add(chestGroup);
      registerCollider(baseMesh);

      // Floating Rotation Token above chest
      const tokenGeom = new THREE.OctahedronGeometry(0.25);
      const tokenMesh = new THREE.Mesh(tokenGeom, trimMat);
      tokenMesh.position.set(0, 1.8, 0);
      chestGroup.add(tokenMesh);

      animatedObjects.push({
        update: (delta, elapsed) => {
          tokenMesh.rotation.y += delta * 2.0;
          tokenMesh.position.y = 1.8 + Math.sin(elapsed * 3.0) * 0.12;
        },
      });

      // Add to interactive nodes
      interactiveNodes.push({
        id,
        type: 'chest',
        position: pos.clone(),
        data: { rarity },
        promptEn: `Open ${rarity.toUpperCase()} Chest [E]`,
        promptAr: `فتح الصندوق (${rarity}) [E]`,
        interact: () => {
          // Animated lid opening
          lidMesh.rotation.x = -Math.PI * 0.45;
        },
      });
    };

    // Spawn Chests across regions
    buildChest('chest_hub_1', 'common', new THREE.Vector3(14, 0, 10));
    buildChest('chest_ux_hidden_1', 'rare', new THREE.Vector3(-42, 0, -115));
    buildChest('chest_ux_waterfall', 'legendary', new THREE.Vector3(44, 0, -170));
    buildChest('chest_ui_skywalk', 'rare', new THREE.Vector3(18, 0, 115));  // moved from skybridge (y=12) to ground
    buildChest('chest_ui_neon_alley', 'legendary', new THREE.Vector3(-48, 0, 195));

    // =========================================================================
    // DEFERRED COLLIDER COMPUTATION
    // Now that all objects are added to the scene graph, force a matrix update
    // so Box3.setFromObject() uses correct world-space positions (not origin).
    // =========================================================================
    worldGroup.updateMatrixWorld(true);
    for (const obj of deferredColliderMeshes) {
      const box = new THREE.Box3().setFromObject(obj);
      // Only register boxes that have meaningful volume (skip degenerate/zero-size)
      if (!box.isEmpty()) {
        colliders.push(box);
      }
    }

    return {
      scene: worldGroup,
      colliders,
      portals: {
        ux: uxPortal,
        ui: uiPortal,
        return_ux: returnUxPortal,
        return_ui: returnUiPortal,
      },
      stationHandles,
      animatedObjects,
      interactiveNodes,
      applyTheme: (theme: 'petrol' | 'neon') => {
        currentTheme = theme;
        drawElectronicCityFloorCanvas(uxCircuitFloor.canvas, theme, 'ux');
        uxCircuitFloor.texture.needsUpdate = true;
        drawElectronicCityFloorCanvas(uiCircuitFloor.canvas, theme, 'ui');
        uiCircuitFloor.texture.needsUpdate = true;

        const hex = getThemeAccentHex(theme);
        // Update road/lamp accent materials
        for (const mat of themeAccentMats) {
          mat.color.setHex(hex);
          mat.emissive.setHex(hex);
        }
        for (const pl of themePointLights) {
          pl.color.setHex(hex);
        }
        // Update all learning station accent materials & lights to match active theme
        for (const handle of stationHandles) {
          for (const mat of handle.accentMats) {
            mat.color.setHex(hex);
            mat.emissive.setHex(hex);
          }
          handle.stationLight.color.setHex(hex);
          // Redraw holographic screen canvas with new theme colours
          updateLearningStationVisual(handle, handle.lastProgress, theme);
        }
      },
    };
  }
}

