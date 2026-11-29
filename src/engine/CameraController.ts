import * as THREE from 'three';

export class CameraController {
  public camera: THREE.PerspectiveCamera;
  public mode: 'third_person' | 'first_person' = 'third_person';

  // Third-person spherical coordinates
  public distance: number = 5.2;
  public minDistance: number = 2.0;
  public maxDistance: number = 9.0;
  public currentDistance: number = 5.2; // Smoothly interpolated actual distance
  public theta: number = 0; // horizontal yaw
  public phi: number = 0.26; // vertical pitch (radians from horizontal - comfortable eye-level horizon)

  private currentTarget: THREE.Vector3 = new THREE.Vector3();
  private raycaster: THREE.Raycaster = new THREE.Raycaster();

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
    this.camera.fov = 58;
    this.camera.near = 0.1;
    this.camera.far = 1000;
    this.camera.updateProjectionMatrix();
  }

  public setMode(mode: 'third_person' | 'first_person') {
    this.mode = mode;
  }

  public toggleMode() {
    this.mode = this.mode === 'third_person' ? 'first_person' : 'third_person';
  }

  /**
   * Immediately snaps the camera behind the player facing `yaw` (used on portal teleports).
   */
  public snapTo(playerPos: THREE.Vector3, yaw?: number) {
    if (yaw !== undefined) {
      this.theta = yaw;
    }
    const targetLookAt = playerPos.clone().add(new THREE.Vector3(0, 1.45, 0));
    this.currentTarget.copy(targetLookAt);
    this.currentDistance = this.distance;

    if (this.mode === 'first_person') {
      const eyePos = playerPos.clone().add(new THREE.Vector3(0, 1.65, 0));
      this.camera.position.copy(eyePos);
      const lookDir = new THREE.Vector3(
        Math.sin(this.theta) * Math.cos(this.phi),
        Math.sin(this.phi),
        Math.cos(this.theta) * Math.cos(this.phi)
      );
      this.camera.lookAt(eyePos.clone().add(lookDir));
    } else {
      const offsetX = Math.sin(this.theta) * Math.cos(this.phi) * this.distance;
      const offsetY = Math.sin(this.phi) * this.distance;
      const offsetZ = Math.cos(this.theta) * Math.cos(this.phi) * this.distance;
      const idealPos = this.currentTarget.clone().sub(new THREE.Vector3(offsetX, -offsetY, offsetZ));
      if (idealPos.y < 0.65) idealPos.y = 0.65;
      this.camera.position.copy(idealPos);
      this.camera.lookAt(this.currentTarget);
    }
  }

  public handlePointerMove(deltaX: number, deltaY: number, sensitivity: number = 0.003) {
    this.theta -= deltaX * sensitivity;
    // Clamp pitch between -0.32 rad (looking up) and +1.15 rad (looking down from above)
    this.phi = Math.max(-0.32, Math.min(1.15, this.phi + deltaY * sensitivity));
  }

  /**
   * Smoothly rotates the camera horizontally behind `targetYaw` so the player
   * always sees where they are heading when turning around (e.g. pressing S to go back).
   */
  public alignTowards(targetYaw: number, delta: number, speed: number = 5.0) {
    const diff = Math.atan2(Math.sin(targetYaw - this.theta), Math.cos(targetYaw - this.theta));
    const factor = 1.0 - Math.exp(-speed * delta);
    this.theta += diff * factor;
  }

  public handleZoom(delta: number) {
    if (this.mode === 'third_person') {
      this.distance = Math.max(this.minDistance, Math.min(this.maxDistance, this.distance + delta * 0.005));
    }
  }

  public update(playerPos: THREE.Vector3, delta: number, colliders: THREE.Box3[] = []) {
    if (this.mode === 'first_person') {
      // First-person eye height (~1.65m)
      const eyePos = playerPos.clone().add(new THREE.Vector3(0, 1.65, 0));
      this.camera.position.copy(eyePos);

      // Look direction from spherical angles
      const lookDir = new THREE.Vector3(
        Math.sin(this.theta) * Math.cos(this.phi),
        Math.sin(this.phi),
        Math.cos(this.theta) * Math.cos(this.phi)
      );
      this.camera.lookAt(eyePos.clone().add(lookDir));
    } else {
      // Third-person smooth follow: comfortable shoulder/chest height framing (1.45m)
      const targetLookAt = playerPos.clone().add(new THREE.Vector3(0, 1.45, 0));
      // Frame-rate independent exponential interpolation for target tracking
      const targetDamp = 1.0 - Math.exp(-12.0 * delta);
      this.currentTarget.lerp(targetLookAt, targetDamp);

      // Calculate camera ideal directional offset from spherical coordinates
      const offsetX = Math.sin(this.theta) * Math.cos(this.phi) * this.distance;
      const offsetY = Math.sin(this.phi) * this.distance;
      const offsetZ = Math.cos(this.theta) * Math.cos(this.phi) * this.distance;

      const idealPos = this.currentTarget.clone().sub(new THREE.Vector3(offsetX, -offsetY, offsetZ));

      // Raycast collision detection to prevent camera clipping through obstacles
      const camRayDir = idealPos.clone().sub(this.currentTarget).normalize();
      const maxDist = this.distance;
      let closestHitDist = maxDist;

      const ray = new THREE.Ray(this.currentTarget, camRayDir);
      const nearPlaneBuffer = 0.35; // Near-plane obstacle clearance buffer

      for (const box of colliders) {
        // Expand box by camera near-plane buffer to ensure the camera frustum never clips inside geometry
        const expandedBox = box.clone().expandByScalar(nearPlaneBuffer);
        const intersectionPoint = new THREE.Vector3();
        if (ray.intersectBox(expandedBox, intersectionPoint)) {
          const hitDist = this.currentTarget.distanceTo(intersectionPoint);
          if (hitDist < closestHitDist && hitDist > 0.4) {
            closestHitDist = hitDist - 0.15; // Clearance margin
          }
        }
      }

      // Clamp minimum distance so camera never clips into player head/backpack
      closestHitDist = Math.max(1.3, closestHitDist);

      // Asymmetric distance interpolation: instant zoom-in on obstruction, smooth recovery
      const distDampingSpeed = (closestHitDist < this.currentDistance) ? 22.0 : 6.0;
      this.currentDistance += (closestHitDist - this.currentDistance) * (1.0 - Math.exp(-distDampingSpeed * delta));

      let desiredPos = this.currentTarget.clone().add(camRayDir.multiplyScalar(this.currentDistance));

      // Ground plane collision protection (camera must never dip under ground level)
      if (desiredPos.y < 0.65) {
        desiredPos.y = 0.65;
      }

      // Smooth camera position interpolation
      const posDamp = 1.0 - Math.exp(-14.0 * delta);
      this.camera.position.lerp(desiredPos, posDamp);
      this.camera.lookAt(this.currentTarget);
    }
  }
}
