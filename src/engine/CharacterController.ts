import * as THREE from 'three';
import { CharacterRig } from './ProceduralCharacterBuilder';
import { CollisionManager } from './CollisionManager';
import { audioManager } from './AudioManager';

export interface InputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  run: boolean;
  jump: boolean;
  interact: boolean;
  virtualJoystick: { x: number; y: number } | null;
}

export class CharacterController {
  private rig: CharacterRig;
  private collisionManager: CollisionManager;
  private camera: THREE.Camera;

  public position: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  public velocity: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  public rotationY: number = 0;

  public isGrounded: boolean = true;
  private walkSpeed: number = 4.2;
  private backwardSpeed: number = 3.2;
  private runSpeed: number = 8.5;
  private jumpForce: number = 6.2;
  private gravity: number = 18.0;

  private stepTimer: number = 0;
  private currentActionName: string = 'idle';
  private latchedMoveDir: THREE.Vector3 | null = null;
  private lastLatchKey: string = '';

  constructor(rig: CharacterRig, collisionManager: CollisionManager, camera: THREE.Camera) {
    this.rig = rig;
    this.collisionManager = collisionManager;
    this.camera = camera;
    this.position.copy(rig.root.position);
    this.rotationY = rig.root.rotation.y;
  }

  public setRig(newRig: CharacterRig) {
    this.rig = newRig;
    this.rig.root.position.copy(this.position);
    this.rig.root.rotation.y = this.rotationY;
  }

  public update(delta: number, input: InputState): { isMoving: boolean; action: string } {
    // 1. Calculate Desired Movement Vector from Inputs (Keyboard or Touch Virtual Joystick)
    let moveX = 0;
    let moveZ = 0;

    if (input.virtualJoystick) {
      moveX = input.virtualJoystick.x;
      moveZ = -input.virtualJoystick.y;
    } else {
      if (input.forward) moveZ += 1;
      if (input.backward) moveZ -= 1;
      if (input.left) moveX -= 1;
      if (input.right) moveX += 1;
    }

    const hasInput = Math.abs(moveX) > 0.05 || Math.abs(moveZ) > 0.05;
    const isRunning = input.run && hasInput;

    // 2. Camera-Relative Movement Vector Decomposition
    const moveDir = new THREE.Vector3();
    const camForward = new THREE.Vector3();
    this.camera.getWorldDirection(camForward);
    camForward.y = 0;
    camForward.normalize();

    const camRight = new THREE.Vector3()
      .crossVectors(camForward, new THREE.Vector3(0, 1, 0))
      .normalize();

    if (hasInput) {
      const isSideOrBack = !input.virtualJoystick && (input.backward || input.left || input.right);
      const latchKey = `${input.forward ? 1 : 0}_${input.backward ? 1 : 0}_${input.left ? 1 : 0}_${input.right ? 1 : 0}`;
      if (isSideOrBack) {
        if (!this.latchedMoveDir || this.lastLatchKey !== latchKey) {
          this.latchedMoveDir = new THREE.Vector3()
            .addScaledVector(camForward, moveZ)
            .addScaledVector(camRight, moveX)
            .normalize();
          this.lastLatchKey = latchKey;
        }
        moveDir.copy(this.latchedMoveDir);
      } else {
        this.latchedMoveDir = null;
        this.lastLatchKey = '';
        // W/Up -> +camForward, S/Down -> -camForward, D/Right -> +camRight, A/Left -> -camRight
        moveDir
          .addScaledVector(camForward, moveZ)
          .addScaledVector(camRight, moveX)
          .normalize();
      }

      // Smooth Angular Rotation Damping (always turn toward movement direction, including backward S key)
      const targetAngle = Math.atan2(moveDir.x, moveDir.z);

      const diff = Math.atan2(Math.sin(targetAngle - this.rotationY), Math.cos(targetAngle - this.rotationY));
      const turnSpeed = isRunning ? 14.0 : 10.0;
      const turnDamping = 1.0 - Math.exp(-turnSpeed * delta);
      this.rotationY += diff * turnDamping;
      this.rig.root.rotation.y = this.rotationY;
    } else {
      this.latchedMoveDir = null;
      this.lastLatchKey = '';
    }

    // 3. Physics & Kinematics Acceleration
    const speed = isRunning ? this.runSpeed : this.walkSpeed;

    if (hasInput) {
      this.velocity.x = moveDir.x * speed;
      this.velocity.z = moveDir.z * speed;
    } else {
      // Smooth friction damping when inputs cease
      const friction = 1.0 - Math.exp(-12.0 * delta);
      this.velocity.x += (0 - this.velocity.x) * friction;
      this.velocity.z += (0 - this.velocity.z) * friction;
    }

    // Jumping & Gravity
    if (input.jump && this.isGrounded) {
      this.velocity.y = this.jumpForce;
      this.isGrounded = false;
      audioManager.playJump();
    }

    if (!this.isGrounded) {
      this.velocity.y -= this.gravity * delta;
    }

    // Target position after applying frame velocity
    const targetPos = this.position.clone().add(
      this.velocity.clone().multiplyScalar(delta)
    );

    // Ground plane collision at y = 0
    if (targetPos.y <= 0) {
      targetPos.y = 0;
      this.velocity.y = 0;
      if (!this.isGrounded) {
        audioManager.playLand();
      }
      this.isGrounded = true;
    }

    // 4. Collision Resolution with World Obstacles
    const resolvedPos = this.collisionManager.resolveCollision(this.position, targetPos);
    this.position.copy(resolvedPos);
    this.rig.root.position.copy(this.position);

    // 5. Footstep Audio Triggers with Cadence Matching
    if (this.isGrounded && hasInput) {
      const stepInterval = isRunning ? 0.32 : 0.52;

      this.stepTimer += delta;
      if (this.stepTimer >= stepInterval) {
        this.stepTimer = 0;
        // Determine surface by position (Z < -45: natural grass/soil, Z > 45: futuristic metal/glass)
        const surface = this.position.z < -45 ? 'grass' : (this.position.z > 45 ? 'metal' : 'stone');
        audioManager.playFootstep(surface);
      }
    }

    // 6. Animation State Blending
    let targetAction = 'idle';
    if (!this.isGrounded) {
      targetAction = 'jump_air';
    } else if (hasInput) {
      targetAction = isRunning ? 'run' : 'walk';
    }

    this.fadeToAction(targetAction, 0.2);

    // Update skeletal animation mixer
    this.rig.mixer.update(delta);

    return {
      isMoving: hasInput,
      action: this.currentActionName,
    };
  }

  public fadeToAction(name: string, duration: number = 0.2) {
    if (this.currentActionName === name) return;

    const prevAction = this.rig.actions[this.currentActionName];
    const nextAction = this.rig.actions[name];

    if (nextAction) {
      nextAction.reset();
      nextAction.setEffectiveTimeScale(1);
      nextAction.setEffectiveWeight(1);
      nextAction.fadeIn(duration);
      nextAction.play();

      if (prevAction) {
        prevAction.fadeOut(duration);
      }

      this.currentActionName = name;
    }
  }

  public playActionOnce(name: string) {
    const action = this.rig.actions[name];
    if (action) {
      action.reset();
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      this.fadeToAction(name, 0.15);

      const onFinished = () => {
        this.rig.mixer.removeEventListener('finished', onFinished);
        this.fadeToAction('idle', 0.3);
      };
      this.rig.mixer.addEventListener('finished', onFinished);
    }
  }
}
