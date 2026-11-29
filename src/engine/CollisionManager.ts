import * as THREE from 'three';

export class CollisionManager {
  private colliders: THREE.Box3[] = [];

  constructor(colliders: THREE.Box3[] = []) {
    this.colliders = colliders;
  }

  public setColliders(colliders: THREE.Box3[]) {
    this.colliders = colliders;
  }

  public addCollider(collider: THREE.Box3) {
    this.colliders.push(collider);
  }

  /**
   * Tests a moving sphere/capsule (character bounding cylinder) against all world colliders.
   * FIX: Skip colliders that are entirely below the character's knee to prevent ground tiles
   *      from acting as invisible horizontal walls at the spawn point.
   * Resolves collision by sliding along obstacle planes.
   */
  public resolveCollision(
    currentPos: THREE.Vector3,
    targetPos: THREE.Vector3,
    radius: number = 0.45,
    height: number = 1.7
  ): THREE.Vector3 {
    const resolved = targetPos.clone();
    const kneeHeight = resolved.y + 0.35; // ignore anything shorter than knee

    // Character bounding box at candidate position
    const charBox = new THREE.Box3(
      new THREE.Vector3(resolved.x - radius, resolved.y, resolved.z - radius),
      new THREE.Vector3(resolved.x + radius, resolved.y + height, resolved.z + radius)
    );

    for (const box of this.colliders) {
      // Skip flat ground slabs / step objects whose top face is below the knee
      if (box.max.y < kneeHeight) continue;

      if (charBox.intersectsBox(box)) {
        // Find penetration depth along X and Z axes
        const overlapX = Math.min(charBox.max.x - box.min.x, box.max.x - charBox.min.x);
        const overlapZ = Math.min(charBox.max.z - box.min.z, box.max.z - charBox.min.z);

        // Resolve along axis of minimal penetration (sliding response)
        if (overlapX < overlapZ) {
          if (currentPos.x < (box.min.x + box.max.x) * 0.5) {
            resolved.x = box.min.x - radius - 0.01;
          } else {
            resolved.x = box.max.x + radius + 0.01;
          }
        } else {
          if (currentPos.z < (box.min.z + box.max.z) * 0.5) {
            resolved.z = box.min.z - radius - 0.01;
          } else {
            resolved.z = box.max.z + radius + 0.01;
          }
        }

        // Recompute test bounding box
        charBox.min.set(resolved.x - radius, resolved.y, resolved.z - radius);
        charBox.max.set(resolved.x + radius, resolved.y + height, resolved.z + radius);
      }
    }

    return resolved;
  }
}

