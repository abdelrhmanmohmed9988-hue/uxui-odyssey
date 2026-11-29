import * as THREE from 'three';
import { ProceduralWorldBuilder, WorldBuildResult } from './ProceduralWorldBuilder';
import { ProceduralCharacterBuilder, CharacterRig } from './ProceduralCharacterBuilder';
import { CharacterController, InputState } from './CharacterController';
import { CameraController } from './CameraController';
import { WeatherManager } from './WeatherManager';
import { PortalManager } from './PortalManager';
import { CollisionManager } from './CollisionManager';
import { CharacterGender, AvatarCustomization } from '../types/player';
import { StageProgress } from '../types/education';
import { updateLearningStationVisual } from './WorldVisualHelpers';

export interface EngineCallbacks {
  onPositionUpdate: (pos: [number, number, number], rot: number) => void;
  onRegionChange: (region: 'ux' | 'ui' | 'hub' | 'remediation') => void;
  onInteractionPrompt: (promptEn: string | null, promptAr: string | null) => void;
  onInteractiveTrigger: (type: string, id: string, data: any) => void;
}

export class Engine {
  public container: HTMLElement;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;

  public worldData: WorldBuildResult;
  public characterRig: CharacterRig;
  public characterController: CharacterController;
  public cameraController: CameraController;
  public weatherManager: WeatherManager;
  public portalManager: PortalManager;
  public collisionManager: CollisionManager;

  private callbacks: EngineCallbacks;
  private clock: THREE.Clock = new THREE.Clock();
  private animationFrameId: number | null = null;
  private isRunning: boolean = false;

  private currentRegion: 'ux' | 'ui' | 'hub' | 'remediation' = 'hub';
  private activeNearbyInteractable: WorldBuildResult['interactiveNodes'][0] | null = null;

  public inputState: InputState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    run: false,
    jump: false,
    interact: false,
    virtualJoystick: null,
  };

  constructor(
    container: HTMLElement,
    gender: CharacterGender = 'boy',
    customization?: Partial<AvatarCustomization>,
    callbacks?: Partial<EngineCallbacks>
  ) {
    this.container = container;
    this.callbacks = {
      onPositionUpdate: () => {},
      onRegionChange: () => {},
      onInteractionPrompt: () => {},
      onInteractiveTrigger: () => {},
      ...callbacks,
    };

    // 1. Initialize Scene & Renderer
    this.scene = new THREE.Scene();

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    container.appendChild(this.renderer.domElement);

    // 2. Initialize Camera & Camera Controller
    this.camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
    this.cameraController = new CameraController(this.camera);

    // 3. Build Connected Open World
    this.worldData = ProceduralWorldBuilder.buildWorld();
    this.scene.add(this.worldData.scene);

    // 4. Collision Manager
    this.collisionManager = new CollisionManager(this.worldData.colliders);

    // 5. Build Player Character & Character Controller
    this.characterRig = ProceduralCharacterBuilder.buildCharacter(gender, customization);
    this.scene.add(this.characterRig.root);
    this.characterController = new CharacterController(this.characterRig, this.collisionManager, this.camera);

    // 6. Weather & Lighting Manager (creates sun directional light + ambient + sky dome)
    this.weatherManager = new WeatherManager(this.scene);

    // 6b. Additional fill & rim light for character and immediate surroundings
    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.7);
    fillLight.position.set(-30, 25, 40);
    this.scene.add(fillLight);

    // 7. Portal Manager & Register Visual Highlights (Entry + Return Portals)
    this.portalManager = new PortalManager();
    if (this.worldData.portals) {
      this.portalManager.registerGateVisuals(
        'ux',
        this.worldData.portals.ux.highlight,
        this.worldData.portals.ux.indicator,
        this.worldData.portals.ux.core
      );
      this.portalManager.registerGateVisuals(
        'ui',
        this.worldData.portals.ui.highlight,
        this.worldData.portals.ui.indicator,
        this.worldData.portals.ui.core
      );
      this.portalManager.registerGateVisuals(
        'return_ux',
        this.worldData.portals.return_ux.highlight,
        this.worldData.portals.return_ux.indicator,
        this.worldData.portals.return_ux.core
      );
      this.portalManager.registerGateVisuals(
        'return_ui',
        this.worldData.portals.return_ui.highlight,
        this.worldData.portals.return_ui.indicator,
        this.worldData.portals.return_ui.core
      );
    }

    // 8. Event Listeners
    this.setupEventListeners();

    // 9. Start Game Loop
    this.start();
  }

  private setupEventListeners() {
    window.addEventListener('resize', this.onWindowResize);

    // Keyboard Listeners
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    // Mouse Controls for Camera
    this.renderer.domElement.addEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.addEventListener('wheel', this.onWheel, { passive: true });
  }

  private onWindowResize = () => {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.inputState.forward = true;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.inputState.backward = true;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        this.inputState.left = true;
        break;
      case 'KeyD':
      case 'ArrowRight':
        this.inputState.right = true;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        this.inputState.run = true;
        break;
      case 'Space':
        this.inputState.jump = true;
        break;
      case 'KeyE':
        this.triggerInteraction();
        break;
      case 'KeyC':
        this.cameraController.toggleMode();
        break;
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    switch (e.code) {
      case 'KeyW':
      case 'ArrowUp':
        this.inputState.forward = false;
        break;
      case 'KeyS':
      case 'ArrowDown':
        this.inputState.backward = false;
        break;
      case 'KeyA':
      case 'ArrowLeft':
        this.inputState.left = false;
        break;
      case 'KeyD':
      case 'ArrowRight':
        this.inputState.right = false;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        this.inputState.run = false;
        break;
      case 'Space':
        this.inputState.jump = false;
        break;
    }
  };

  private isPointerDown: boolean = false;
  private prevPointerX: number = 0;
  private prevPointerY: number = 0;

  private onMouseMove = (e: MouseEvent) => {
    if (e.buttons === 1) { // Left mouse drag to rotate camera
      const deltaX = e.movementX || 0;
      const deltaY = e.movementY || 0;
      this.cameraController.handlePointerMove(deltaX, deltaY);
    }
  };

  private onWheel = (e: WheelEvent) => {
    this.cameraController.handleZoom(e.deltaY);
  };

  public handleTouchDrag(deltaX: number, deltaY: number) {
    this.cameraController.handlePointerMove(deltaX, deltaY, 0.005);
  }

  public setVirtualJoystick(x: number, y: number) {
    this.inputState.virtualJoystick = { x, y };
  }

  public clearVirtualJoystick() {
    this.inputState.virtualJoystick = null;
  }

  public triggerJump() {
    this.inputState.jump = true;
    setTimeout(() => {
      this.inputState.jump = false;
    }, 150);
  }

  public triggerInteraction() {
    // 1. Check Portal Activation (Front-only via PortalManager)
    const portalStatus = this.portalManager.checkProximity(this.characterController.position);
    if (portalStatus.activeGate) {
      const result = this.portalManager.activatePortal(portalStatus.activeGate);
      if (result) {
        this.teleportPlayer(result.spawnPos, result.spawnYaw);
        this.setRegion(result.region);
      }
      return;
    }

    // 2. Check Interactive Nodes (Chests, Learning Stations, Remediation)
    if (this.activeNearbyInteractable) {
      this.activeNearbyInteractable.interact();
      this.characterController.playActionOnce('interact');
      this.callbacks.onInteractiveTrigger(
        this.activeNearbyInteractable.type,
        this.activeNearbyInteractable.id,
        this.activeNearbyInteractable.data
      );
    }
  }

  public teleportPlayer(pos: THREE.Vector3, yaw?: number) {
    this.characterController.position.copy(pos);
    this.characterRig.root.position.copy(pos);
    if (yaw !== undefined) {
      this.characterController.rotationY = yaw;
      this.characterRig.root.rotation.y = yaw;
    }
    this.cameraController.snapTo(pos, yaw);
  }

  public applyTheme(theme: 'petrol' | 'neon') {
    this.worldData.applyTheme(theme);
  }

  public refreshLearningStations(
    uxProgress: Record<string, StageProgress>,
    uiProgress: Record<string, StageProgress>
  ) {
    for (const handle of this.worldData.stationHandles) {
      const progress = handle.path === 'ux'
        ? uxProgress[handle.stageNumber]
        : uiProgress[handle.stageNumber];
      updateLearningStationVisual(handle, progress);
    }
  }

  public setRegion(region: 'ux' | 'ui' | 'hub' | 'remediation') {
    if (this.currentRegion !== region) {
      this.currentRegion = region;
      this.callbacks.onRegionChange(region);
    }
  }

  public updateCharacterAppearance(gender: CharacterGender, customization: Partial<AvatarCustomization>) {
    this.scene.remove(this.characterRig.root);
    const newRig = ProceduralCharacterBuilder.buildCharacter(gender, customization);
    this.characterRig = newRig;
    this.scene.add(newRig.root);
    this.characterController.setRig(newRig);
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.clock.start();
    this.loop();
  }

  public stop() {
    this.isRunning = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private loop = () => {
    if (!this.isRunning) return;

    this.animationFrameId = requestAnimationFrame(this.loop);

    const delta = Math.min(this.clock.getDelta(), 0.1);
    const elapsed = this.clock.getElapsedTime();

    // 1. Update Character
    this.characterController.update(delta, this.inputState);

    // Auto-align camera behind player when walking backward or sideways so destination is visible ahead
    if (this.inputState.backward || this.inputState.left || this.inputState.right) {
      this.cameraController.alignTowards(this.characterController.rotationY, delta, 4.5);
    }

    // 2. Update Camera
    this.cameraController.update(
      this.characterController.position,
      delta,
      this.worldData.colliders
    );

    // 3. Update Weather & Sky
    this.weatherManager.update(delta, this.characterController.position);

    // 4. Update World Animated Objects (Portal rings, water, rotating chest tokens)
    for (const anim of this.worldData.animatedObjects) {
      anim.update(delta, elapsed);
    }

    // 5. Evaluate Interaction Proximity
    this.evaluateInteraction();

    // 6. Region Detection based on Z coordinate
    const pz = this.characterController.position.z;
    if (pz < -50) {
      this.setRegion('ux');
    } else if (pz > 50) {
      this.setRegion('ui');
    } else {
      this.setRegion('hub');
    }

    // 7. Fire Callback for React HUD
    this.callbacks.onPositionUpdate(
      [
        this.characterController.position.x,
        this.characterController.position.y,
        this.characterController.position.z,
      ],
      this.characterController.rotationY
    );

    // 8. Render Viewport
    this.renderer.render(this.scene, this.camera);
  };

  private evaluateInteraction() {
    const playerPos = this.characterController.position;

    // Check Portals first (Front-only activation + backside/side warning)
    const portalStatus = this.portalManager.checkProximity(playerPos);
    if (portalStatus.canEnterUx) {
      this.callbacks.onInteractionPrompt('Press E to Enter UX World', 'اضغط E للدخول إلى عالم UX');
      this.activeNearbyInteractable = null;
      return;
    }
    if (portalStatus.canEnterUi) {
      this.callbacks.onInteractionPrompt('Press E to Enter UI World', 'اضغط E للدخول إلى عالم UI');
      this.activeNearbyInteractable = null;
      return;
    }
    if (portalStatus.canReturnFromUx || portalStatus.canReturnFromUi) {
      this.callbacks.onInteractionPrompt('Press E to Return to Central Plaza', 'اضغط E للعودة إلى الساحة المركزية');
      this.activeNearbyInteractable = null;
      return;
    }
    if (portalStatus.isBlockedSideOrBack) {
      this.callbacks.onInteractionPrompt('Approach the front entrance of the portal.', 'اقترب من المدخل الأمامي للبوابة.');
      this.activeNearbyInteractable = null;
      return;
    }

    // Check Interactive Chests and Learning Stations
    let closestNode: WorldBuildResult['interactiveNodes'][0] | null = null;
    let closestDist = 4.0;

    for (const node of this.worldData.interactiveNodes) {
      const dist = playerPos.distanceTo(node.position);
      if (dist < closestDist) {
        closestDist = dist;
        closestNode = node;
      }
    }

    if (closestNode) {
      this.activeNearbyInteractable = closestNode;
      this.callbacks.onInteractionPrompt(closestNode.promptEn, closestNode.promptAr);
    } else {
      this.activeNearbyInteractable = null;
      this.callbacks.onInteractionPrompt(null, null);
    }
  }

  public dispose() {
    this.stop();
    window.removeEventListener('resize', this.onWindowResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    if (this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}

