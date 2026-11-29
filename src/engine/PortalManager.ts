import * as THREE from 'three';
import { audioManager } from './AudioManager';

export type PortalId = 'ux' | 'ui' | 'return_ux' | 'return_ui';

export interface PortalProximityState {
  isNearUx: boolean;
  isNearUi: boolean;
  distanceToUx: number;
  distanceToUi: number;
  canEnterUx: boolean;
  canEnterUi: boolean;
  canReturnFromUx: boolean;
  canReturnFromUi: boolean;
  isBlockedSideOrBack: boolean;
  blockedPortal: PortalId | null;
  activeGate: PortalId | null;
}

interface PortalConfig {
  id: PortalId;
  pos: THREE.Vector3;
  /** Unit vector on XZ plane pointing outward from the front entrance */
  frontNormal: THREE.Vector2;
  spawnPos: THREE.Vector3;
  spawnYaw: number;
  targetRegion: 'ux' | 'ui' | 'hub';
  activationRadius: number;
  glowRadius: number;
}

export class PortalManager {
  // Monumental World Portals in Central Plaza (facing toward player at plaza center)
  public uxPortalPos: THREE.Vector3 = new THREE.Vector3(-14, 0, 26);
  public uiPortalPos: THREE.Vector3 = new THREE.Vector3(14, 0, 26);

  // Return Portals inside UX and UI worlds
  public returnUxPortalPos: THREE.Vector3 = new THREE.Vector3(0, 0, -58);
  public returnUiPortalPos: THREE.Vector3 = new THREE.Vector3(0, 0, 58);

  private configs: Record<PortalId, PortalConfig>;

  // Transition / debounce state
  public isTransitioning: boolean = false;
  private transitionTimer: ReturnType<typeof setTimeout> | null = null;

  // Visual highlight & icon hooks
  private visuals: Partial<Record<PortalId, {
    highlight: THREE.Mesh;
    indicator: THREE.Group;
    core?: THREE.Mesh;
  }>> = {};

  constructor() {
    // Compute normalized front vectors facing Central Plaza center (0, 0, 0)
    const uxFront = new THREE.Vector2(0 - this.uxPortalPos.x, 0 - this.uxPortalPos.z).normalize();
    const uiFront = new THREE.Vector2(0 - this.uiPortalPos.x, 0 - this.uiPortalPos.z).normalize();

    this.configs = {
      ux: {
        id: 'ux',
        pos: this.uxPortalPos.clone(),
        frontNormal: uxFront,
        spawnPos: new THREE.Vector3(0, 0, -72),
        spawnYaw: Math.PI, // Facing -Z into UX City
        targetRegion: 'ux',
        activationRadius: 7.5,
        glowRadius: 22.0,
      },
      ui: {
        id: 'ui',
        pos: this.uiPortalPos.clone(),
        frontNormal: uiFront,
        spawnPos: new THREE.Vector3(0, 0, 72),
        spawnYaw: 0, // Facing +Z into UI Metropolis
        targetRegion: 'ui',
        activationRadius: 7.5,
        glowRadius: 22.0,
      },
      return_ux: {
        id: 'return_ux',
        pos: this.returnUxPortalPos.clone(),
        frontNormal: new THREE.Vector2(0, -1), // Faces -Z into UX City
        spawnPos: new THREE.Vector3(0, 0, 8),
        spawnYaw: 0, // Facing +Z toward twin portals in Central Plaza
        targetRegion: 'hub',
        activationRadius: 6.8,
        glowRadius: 18.0,
      },
      return_ui: {
        id: 'return_ui',
        pos: this.returnUiPortalPos.clone(),
        frontNormal: new THREE.Vector2(0, 1), // Faces +Z into UI Metropolis
        spawnPos: new THREE.Vector3(0, 0, 8),
        spawnYaw: 0, // Facing +Z toward twin portals in Central Plaza
        targetRegion: 'hub',
        activationRadius: 6.8,
        glowRadius: 18.0,
      },
    };
  }

  public registerGateVisuals(
    type: PortalId,
    highlightMesh: THREE.Mesh,
    indicatorGroup: THREE.Group,
    coreMesh?: THREE.Mesh
  ) {
    this.visuals[type] = {
      highlight: highlightMesh,
      indicator: indicatorGroup,
      core: coreMesh,
    };
  }

  /**
   * Checks whether the player is within the front entrance cone of a portal.
   * Backside and side approaches are explicitly rejected and flagged.
   */
  private evaluatePortalApproach(
    playerPos: THREE.Vector3,
    cfg: PortalConfig
  ): { isNear: boolean; dist: number; canEnter: boolean; isBlockedSideOrBack: boolean } {
    const dx = playerPos.x - cfg.pos.x;
    const dz = playerPos.z - cfg.pos.z;
    const dist = Math.hypot(dx, dz);
    const isNear = dist < cfg.glowRadius;

    if (this.isTransitioning || dist >= cfg.activationRadius || dist < 0.01) {
      return { isNear, dist, canEnter: false, isBlockedSideOrBack: false };
    }

    // Dot product between portal's front normal and vector from portal -> player
    const invDist = 1 / dist;
    const dot = (dx * invDist) * cfg.frontNormal.x + (dz * invDist) * cfg.frontNormal.y;

    // Front entrance cone: dot >= 0.45 (~63 deg half-angle in front of portal)
    if (dot >= 0.45) {
      return { isNear, dist, canEnter: true, isBlockedSideOrBack: false };
    }

    // Approaching from behind or side within activation radius
    return { isNear, dist, canEnter: false, isBlockedSideOrBack: true };
  }

  private updatePortalVisual(id: PortalId, canEnter: boolean) {
    const v = this.visuals[id];
    if (!v) return;

    v.highlight.visible = canEnter;
    if (canEnter) {
      const mat = v.highlight.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.55 + 0.35 * Math.sin(Date.now() * 0.006);
    }

    v.indicator.visible = canEnter;
    if (canEnter) {
      v.indicator.position.y = 9.2 + Math.sin(Date.now() * 0.005) * 0.25;
      v.indicator.rotation.y += 0.02;
    }
  }

  public checkProximity(playerPos: THREE.Vector3): PortalProximityState {
    const ux = this.evaluatePortalApproach(playerPos, this.configs.ux);
    const ui = this.evaluatePortalApproach(playerPos, this.configs.ui);
    const retUx = this.evaluatePortalApproach(playerPos, this.configs.return_ux);
    const retUi = this.evaluatePortalApproach(playerPos, this.configs.return_ui);

    this.updatePortalVisual('ux', ux.canEnter);
    this.updatePortalVisual('ui', ui.canEnter);
    this.updatePortalVisual('return_ux', retUx.canEnter);
    this.updatePortalVisual('return_ui', retUi.canEnter);

    let activeGate: PortalId | null = null;
    if (ux.canEnter) activeGate = 'ux';
    else if (ui.canEnter) activeGate = 'ui';
    else if (retUx.canEnter) activeGate = 'return_ux';
    else if (retUi.canEnter) activeGate = 'return_ui';

    let blockedPortal: PortalId | null = null;
    if (!activeGate) {
      if (ux.isBlockedSideOrBack) blockedPortal = 'ux';
      else if (ui.isBlockedSideOrBack) blockedPortal = 'ui';
      else if (retUx.isBlockedSideOrBack) blockedPortal = 'return_ux';
      else if (retUi.isBlockedSideOrBack) blockedPortal = 'return_ui';
    }

    return {
      isNearUx: ux.isNear,
      isNearUi: ui.isNear,
      distanceToUx: ux.dist,
      distanceToUi: ui.dist,
      canEnterUx: ux.canEnter,
      canEnterUi: ui.canEnter,
      canReturnFromUx: retUx.canEnter,
      canReturnFromUi: retUi.canEnter,
      isBlockedSideOrBack: blockedPortal !== null,
      blockedPortal,
      activeGate,
    };
  }

  /**
   * Triggers the full gate activation sequence:
   * 1. Locks interaction to prevent duplicate activation.
   * 2. Plays audio and visual surge.
   * 3. Returns the exact destination spawnPos, spawnYaw, and targetRegion.
   */
  public activatePortal(
    target: PortalId
  ): { spawnPos: THREE.Vector3; spawnYaw: number; region: 'ux' | 'ui' | 'hub' } | null {
    if (this.isTransitioning) {
      return null;
    }

    const cfg = this.configs[target];
    if (!cfg) return null;

    this.isTransitioning = true;
    audioManager.playPortalActivate();

    const activeCore = this.visuals[target]?.core;
    if (activeCore) {
      activeCore.scale.set(1.35, 1.35, 1.35);
      setTimeout(() => {
        if (activeCore) activeCore.scale.set(1.0, 1.0, 1.0);
      }, 900);
    }

    if (this.transitionTimer) clearTimeout(this.transitionTimer);
    this.transitionTimer = setTimeout(() => {
      this.isTransitioning = false;
      this.transitionTimer = null;
    }, 1400);

    return {
      spawnPos: cfg.spawnPos.clone(),
      spawnYaw: cfg.spawnYaw,
      region: cfg.targetRegion,
    };
  }
}
