import * as THREE from 'three';
import { AvatarCustomization, CharacterGender } from '../types/player';
import { TextureGenerator } from './TextureGenerator';

export interface CharacterRig {
  root: THREE.Group;
  bones: Record<string, THREE.Bone>;
  skeleton: THREE.Skeleton;
  materials: {
    skin: THREE.MeshStandardMaterial;
    eyes: THREE.MeshStandardMaterial;
    hair: THREE.MeshStandardMaterial;
    jacket: THREE.MeshStandardMaterial;
    shirt: THREE.MeshStandardMaterial;
    pants: THREE.MeshStandardMaterial;
    shoes: THREE.MeshStandardMaterial;
    accessories: THREE.MeshStandardMaterial;
  };
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  currentActionName: string;
}

export class ProceduralCharacterBuilder {
  /**
   * Builds an anatomically realistic, proportional 3D human teenager character.
   * Features true 3D facial anatomy, articulated 5-finger hands, layered clothing,
   * contoured limbs, molded footwear, and biomechanically accurate skeletal animations.
   */
  public static buildCharacter(gender: CharacterGender, customization?: Partial<AvatarCustomization>): CharacterRig {
    const root = new THREE.Group();
    root.name = `Character_${gender}`;

    const isBoy = gender === 'boy';
    const skinColor = customization?.skinTone || (isBoy ? '#d4a373' : '#d99b7b');
    const eyeColor = customization?.eyeColor || '#4e3019';
    const hairColor = customization?.hairColor || (isBoy ? '#231810' : '#1c120c');

    // 1. Procedural PBR & Detail Textures
    const eyeIrisTex = TextureGenerator.createEyeIrisTexture(eyeColor);
    const fabricTex = TextureGenerator.createFabricTexture();

    // 2. High-Fidelity PBR Materials
    const materials = {
      skin: new THREE.MeshStandardMaterial({
        color: new THREE.Color(skinColor),
        roughness: 0.46,
        metalness: 0.02,
        emissive: new THREE.Color(skinColor),
        emissiveIntensity: 0.08,
      }),
      eyes: new THREE.MeshStandardMaterial({
        map: eyeIrisTex,
        roughness: 0.06,
        metalness: 0.08,
      }),
      hair: new THREE.MeshStandardMaterial({
        color: new THREE.Color(hairColor),
        roughness: 0.58,
        metalness: 0.08,
      }),
      jacket: new THREE.MeshStandardMaterial({
        color: new THREE.Color(isBoy ? 0x1d4ed8 : 0x0f766e), // Royal Blue (boy) vs Explorer Teal (girl)
        roughness: 0.48,
        metalness: 0.12,
        aoMap: fabricTex,
      }),
      shirt: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0xf8fafc), // Clean white ribbed crew-neck
        roughness: 0.72,
        metalness: 0.0,
      }),
      pants: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x334155), // Slate tactical cargo pants
        roughness: 0.62,
        metalness: 0.06,
        aoMap: fabricTex,
      }),
      shoes: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x1e293b),
        roughness: 0.42,
        metalness: 0.18,
      }),
      accessories: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x06b6d4), // Cyan digital display / metallic hardware
        roughness: 0.28,
        metalness: 0.55,
        emissive: new THREE.Color(0x083344),
      }),
    };

    // Ancillary materials for realistic details
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      metalness: 0.88,
      roughness: 0.22,
    });
    const lipsMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isBoy ? '#aa6858' : '#be6260'),
      roughness: 0.38,
      metalness: 0.04,
    });
    const scleraMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.12,
      metalness: 0.02,
    });
    const bootRubberMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.85,
      metalness: 0.05,
    });
    const bootMidsoleMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.6,
      metalness: 0.05,
    });
    const lacesMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.65,
    });

    // 3. Humanoid Bone Hierarchy with Anatomical Heights
    // Boy: ~1.74m total height; Girl: ~1.68m total height
    const scaleY = isBoy ? 1.0 : 0.965;
    const shoulderWidth = isBoy ? 0.21 : 0.185;
    const hipWidth = isBoy ? 0.115 : 0.125;

    const bones: Record<string, THREE.Bone> = {};

    const rootBone = new THREE.Bone();
    rootBone.name = 'Root';
    rootBone.position.set(0, 0, 0);
    bones.Root = rootBone;

    const hips = new THREE.Bone();
    hips.name = 'Hips';
    hips.position.set(0, 0.94 * scaleY, 0);
    rootBone.add(hips);
    bones.Hips = hips;

    const spine = new THREE.Bone();
    spine.name = 'Spine';
    spine.position.set(0, 0.17 * scaleY, 0);
    hips.add(spine);
    bones.Spine = spine;

    const chest = new THREE.Bone();
    chest.name = 'Chest';
    chest.position.set(0, 0.22 * scaleY, 0);
    spine.add(chest);
    bones.Chest = chest;

    const neck = new THREE.Bone();
    neck.name = 'Neck';
    neck.position.set(0, 0.15 * scaleY, 0);
    chest.add(neck);
    bones.Neck = neck;

    const head = new THREE.Bone();
    head.name = 'Head';
    head.position.set(0, 0.12 * scaleY, 0);
    neck.add(head);
    bones.Head = head;

    // Left Arm
    const leftShoulder = new THREE.Bone();
    leftShoulder.name = 'LeftShoulder';
    leftShoulder.position.set(shoulderWidth * 0.5, 0.11 * scaleY, 0);
    chest.add(leftShoulder);
    bones.LeftShoulder = leftShoulder;

    const leftUpperArm = new THREE.Bone();
    leftUpperArm.name = 'LeftUpperArm';
    leftUpperArm.position.set(shoulderWidth * 0.55, 0, 0);
    leftShoulder.add(leftUpperArm);
    bones.LeftUpperArm = leftUpperArm;

    const leftLowerArm = new THREE.Bone();
    leftLowerArm.name = 'LeftLowerArm';
    leftLowerArm.position.set(0.24 * scaleY, 0, 0);
    leftUpperArm.add(leftLowerArm);
    bones.LeftLowerArm = leftLowerArm;

    const leftHand = new THREE.Bone();
    leftHand.name = 'LeftHand';
    leftHand.position.set(0.22 * scaleY, 0, 0);
    leftLowerArm.add(leftHand);
    bones.LeftHand = leftHand;

    // Right Arm
    const rightShoulder = new THREE.Bone();
    rightShoulder.name = 'RightShoulder';
    rightShoulder.position.set(-shoulderWidth * 0.5, 0.11 * scaleY, 0);
    chest.add(rightShoulder);
    bones.RightShoulder = rightShoulder;

    const rightUpperArm = new THREE.Bone();
    rightUpperArm.name = 'RightUpperArm';
    rightUpperArm.position.set(-shoulderWidth * 0.55, 0, 0);
    rightShoulder.add(rightUpperArm);
    bones.RightUpperArm = rightUpperArm;

    const rightLowerArm = new THREE.Bone();
    rightLowerArm.name = 'RightLowerArm';
    rightLowerArm.position.set(-0.24 * scaleY, 0, 0);
    rightUpperArm.add(rightLowerArm);
    bones.RightLowerArm = rightLowerArm;

    const rightHand = new THREE.Bone();
    rightHand.name = 'RightHand';
    rightHand.position.set(-0.22 * scaleY, 0, 0);
    rightLowerArm.add(rightHand);
    bones.RightHand = rightHand;

    // Left Leg
    const leftUpperLeg = new THREE.Bone();
    leftUpperLeg.name = 'LeftUpperLeg';
    leftUpperLeg.position.set(hipWidth, -0.06 * scaleY, 0);
    hips.add(leftUpperLeg);
    bones.LeftUpperLeg = leftUpperLeg;

    const leftLowerLeg = new THREE.Bone();
    leftLowerLeg.name = 'LeftLowerLeg';
    leftLowerLeg.position.set(0, -0.42 * scaleY, 0);
    leftUpperLeg.add(leftLowerLeg);
    bones.LeftLowerLeg = leftLowerLeg;

    const leftFoot = new THREE.Bone();
    leftFoot.name = 'LeftFoot';
    leftFoot.position.set(0, -0.42 * scaleY, 0.05);
    leftLowerLeg.add(leftFoot);
    bones.LeftFoot = leftFoot;

    // Right Leg
    const rightUpperLeg = new THREE.Bone();
    rightUpperLeg.name = 'RightUpperLeg';
    rightUpperLeg.position.set(-hipWidth, -0.06 * scaleY, 0);
    hips.add(rightUpperLeg);
    bones.RightUpperLeg = rightUpperLeg;

    const rightLowerLeg = new THREE.Bone();
    rightLowerLeg.name = 'RightLowerLeg';
    rightLowerLeg.position.set(0, -0.42 * scaleY, 0);
    rightUpperLeg.add(rightLowerLeg);
    bones.RightLowerLeg = rightLowerLeg;

    const rightFoot = new THREE.Bone();
    rightFoot.name = 'RightFoot';
    rightFoot.position.set(0, -0.42 * scaleY, 0.05);
    rightLowerLeg.add(rightFoot);
    bones.RightFoot = rightFoot;

    const boneList = [
      rootBone, hips, spine, chest, neck, head,
      leftShoulder, leftUpperArm, leftLowerArm, leftHand,
      rightShoulder, rightUpperArm, rightLowerArm, rightHand,
      leftUpperLeg, leftLowerLeg, leftFoot,
      rightUpperLeg, rightLowerLeg, rightFoot,
    ];
    const skeleton = new THREE.Skeleton(boneList);

    // =========================================================================
    // 4. ANATOMICALLY SCULPTED TORSO & LAYERED CLOTHING
    // =========================================================================
    const chestW = isBoy ? 0.38 : 0.33;
    const waistW = isBoy ? 0.30 : 0.27;

    // 4a. Upper Chest / Pectorals & Field Jacket
    const chestGeom = new THREE.CylinderGeometry(chestW * 0.5, waistW * 0.52, 0.34, 18);
    chestGeom.scale(1.0, 1.0, 0.78); // Oval human depth profile
    const chestMesh = new THREE.Mesh(chestGeom, materials.jacket);
    chestMesh.position.set(0, 0.09, 0);
    chestMesh.castShadow = true;
    chestMesh.receiveShadow = true;
    chest.add(chestMesh);

    // Jacket Turned-Down Structured Collar
    const collarGeom = new THREE.TorusGeometry(0.12, 0.026, 8, 18, Math.PI * 1.4);
    const collarMesh = new THREE.Mesh(collarGeom, materials.jacket);
    collarMesh.rotation.x = -Math.PI * 0.45;
    collarMesh.rotation.z = Math.PI * 0.2;
    collarMesh.position.set(0, 0.23, -0.01);
    chest.add(collarMesh);

    // Inner Crew-Neck Undershirt
    const undershirtGeom = new THREE.CylinderGeometry(0.11, 0.12, 0.08, 16);
    undershirtGeom.scale(1.0, 1.0, 0.75);
    const undershirtMesh = new THREE.Mesh(undershirtGeom, materials.shirt);
    undershirtMesh.position.set(0, 0.21, 0.02);
    chest.add(undershirtMesh);

    // Front Zipper Runner Track
    const zipperGeom = new THREE.BoxGeometry(0.016, 0.32, 0.01);
    const zipperMesh = new THREE.Mesh(zipperGeom, metalMat);
    zipperMesh.position.set(0, 0.08, chestW * 0.39 * 0.78 + 0.01);
    chest.add(zipperMesh);

    // Metallic Zipper Pull Slider
    const zipPullGeom = new THREE.BoxGeometry(0.014, 0.03, 0.014);
    const zipPullMesh = new THREE.Mesh(zipPullGeom, metalMat);
    zipPullMesh.position.set(0, 0.16, chestW * 0.39 * 0.78 + 0.018);
    chest.add(zipPullMesh);

    // Tactical Chest Utility Pockets with Protective Flaps
    const pocketGeom = new THREE.BoxGeometry(0.08, 0.09, 0.03);
    const flapGeom = new THREE.BoxGeometry(0.084, 0.025, 0.034);

    const leftPocket = new THREE.Mesh(pocketGeom, materials.jacket);
    leftPocket.position.set(0.09, 0.07, 0.14);
    chest.add(leftPocket);
    const leftFlap = new THREE.Mesh(flapGeom, materials.jacket);
    leftFlap.position.set(0.09, 0.115, 0.142);
    chest.add(leftFlap);

    const rightPocket = new THREE.Mesh(pocketGeom, materials.jacket);
    rightPocket.position.set(-0.09, 0.07, 0.14);
    chest.add(rightPocket);
    const rightFlap = new THREE.Mesh(flapGeom, materials.jacket);
    rightFlap.position.set(-0.09, 0.115, 0.142);
    chest.add(rightFlap);

    // Character-Specific Badges & Emblems
    if (isBoy) {
      // Carabiner Lock Clip (Ahmed)
      const carabinerGeom = new THREE.TorusGeometry(0.018, 0.004, 6, 14);
      const carabiner = new THREE.Mesh(carabinerGeom, metalMat);
      carabiner.position.set(0.10, 0.14, 0.155);
      chest.add(carabiner);

      // Name Patch
      const namePatchMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
      const namePatch = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.022), namePatchMat);
      namePatch.position.set(0.09, 0.165, 0.158);
      chest.add(namePatch);
    } else {
      // Egyptian Flag Patch (Sarah)
      const flagGeom = new THREE.BoxGeometry(0.055, 0.03, 0.006);
      const flagMesh = new THREE.Mesh(flagGeom, new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }));
      flagMesh.position.set(-0.09, 0.13, 0.152);
      chest.add(flagMesh);

      // Golden Scarab Shoulder Shield Emblem
      const scarabMat = new THREE.MeshStandardMaterial({ color: 0xdfb141, metalness: 0.88, roughness: 0.22 });
      const shieldMesh = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.032, 5), scarabMat);
      shieldMesh.rotation.z = Math.PI;
      shieldMesh.position.set(0.09, 0.165, 0.152);
      chest.add(shieldMesh);
    }

    // Explorer Utility Backpack with Padded Straps
    const backpackBodyGeom = new THREE.BoxGeometry(0.28, 0.35, 0.16);
    const backpackBody = new THREE.Mesh(backpackBodyGeom, materials.shoes);
    backpackBody.position.set(0, 0.09, -0.165);
    chest.add(backpackBody);

    const backpackFrontPouchGeom = new THREE.BoxGeometry(0.22, 0.18, 0.08);
    const backpackFrontPouch = new THREE.Mesh(backpackFrontPouchGeom, materials.shoes);
    backpackFrontPouch.position.set(0, 0.04, -0.27);
    chest.add(backpackFrontPouch);

    // Bedroll / Tech Equipment Mat at bottom of backpack
    const bedrollGeom = new THREE.CylinderGeometry(0.055, 0.055, 0.32, 14);
    bedrollGeom.rotateZ(Math.PI * 0.5);
    const bedrollMesh = new THREE.Mesh(bedrollGeom, materials.pants);
    bedrollMesh.position.set(0, -0.11, -0.18);
    chest.add(bedrollMesh);

    // Ergonomic Backpack Shoulder Straps
    const strapLGeom = new THREE.BoxGeometry(0.04, 0.30, 0.016);
    const strapL = new THREE.Mesh(strapLGeom, materials.shoes);
    strapL.position.set(0.12, 0.08, 0.08);
    chest.add(strapL);

    const strapR = new THREE.Mesh(strapLGeom, materials.shoes);
    strapR.position.set(-0.12, 0.08, 0.08);
    chest.add(strapR);

    // 4b. Spine / Midriff & Tactical Belt
    const spineGeom = new THREE.CylinderGeometry(waistW * 0.52, waistW * 0.50, 0.18, 16);
    spineGeom.scale(1.0, 1.0, 0.78);
    const spineMesh = new THREE.Mesh(spineGeom, materials.jacket);
    spineMesh.position.set(0, 0.08, 0);
    spine.add(spineMesh);

    // 4c. Pelvis / Hips & Webbing Belt
    const hipsGeom = new THREE.CylinderGeometry(waistW * 0.51, waistW * 0.55, 0.18, 16);
    hipsGeom.scale(1.0, 1.0, 0.82);
    const hipsMesh = new THREE.Mesh(hipsGeom, materials.pants);
    hipsMesh.castShadow = true;
    hips.add(hipsMesh);

    // Tactical Webbing Belt
    const beltGeom = new THREE.CylinderGeometry(waistW * 0.53, waistW * 0.53, 0.04, 16);
    beltGeom.scale(1.02, 1.0, 0.84);
    const beltMesh = new THREE.Mesh(beltGeom, materials.shoes);
    beltMesh.position.set(0, 0.06, 0);
    hips.add(beltMesh);

    // Metallic Belt Buckle
    const buckleGeom = new THREE.BoxGeometry(0.045, 0.038, 0.014);
    const buckleMesh = new THREE.Mesh(buckleGeom, metalMat);
    buckleMesh.position.set(0, 0.06, waistW * 0.53 * 0.84 + 0.01);
    hips.add(buckleMesh);

    // =========================================================================
    // 5. TRUE 3D SCULPTED HUMAN TEENAGER HEAD & FACIAL ANATOMY
    // =========================================================================
    // 5a. Cranium & Facial Base
    const headGeom = new THREE.SphereGeometry(0.125, 24, 24);
    headGeom.scale(0.88, 1.12, 0.98); // Proportional cranial vault
    const headMesh = new THREE.Mesh(headGeom, materials.skin);
    headMesh.position.set(0, 0.06, 0);
    headMesh.castShadow = true;
    head.add(headMesh);

    // 5b. Anatomical Jawline & Defined Chin
    const jawGeom = new THREE.CylinderGeometry(0.065, isBoy ? 0.046 : 0.036, 0.08, 12);
    jawGeom.scale(1.1, 1.0, 1.15);
    const jawMesh = new THREE.Mesh(jawGeom, materials.skin);
    jawMesh.position.set(0, -0.04, 0.03);
    head.add(jawMesh);

    // Sculpted Chin Tip
    const chinTipGeom = new THREE.SphereGeometry(isBoy ? 0.024 : 0.018, 12, 12);
    chinTipGeom.scale(1.2, 0.9, 1.1);
    const chinTipMesh = new THREE.Mesh(chinTipGeom, materials.skin);
    chinTipMesh.position.set(0, -0.07, 0.075);
    head.add(chinTipMesh);

    // Cheekbones (Zygomatic Arches)
    const cheekGeom = new THREE.SphereGeometry(0.032, 12, 12);
    cheekGeom.scale(1.2, 0.8, 0.7);

    const leftCheek = new THREE.Mesh(cheekGeom, materials.skin);
    leftCheek.position.set(0.065, 0.035, 0.085);
    head.add(leftCheek);

    const rightCheek = new THREE.Mesh(cheekGeom, materials.skin);
    rightCheek.position.set(-0.065, 0.035, 0.085);
    head.add(rightCheek);

    // 5c. True 3D Ears (Helix, Concha, Lobule)
    const createEar = (isLeft: boolean) => {
      const earGroup = new THREE.Group();
      const earX = isLeft ? 0.095 : -0.095;

      // Outer Helix Rim
      const helixGeom = new THREE.TorusGeometry(0.024, 0.005, 8, 16, Math.PI * 1.5);
      const helix = new THREE.Mesh(helixGeom, materials.skin);
      helix.rotation.y = isLeft ? Math.PI * 0.15 : -Math.PI * 0.15;
      helix.rotation.z = isLeft ? -0.2 : 0.2;
      earGroup.add(helix);

      // Inner Concha Cavity
      const conchaGeom = new THREE.SphereGeometry(0.014, 10, 10);
      conchaGeom.scale(0.5, 1.0, 0.7);
      const concha = new THREE.Mesh(conchaGeom, materials.skin);
      concha.position.set(isLeft ? -0.004 : 0.004, 0, 0);
      earGroup.add(concha);

      // Soft Fleshy Lobule (Earlobe)
      const lobuleGeom = new THREE.SphereGeometry(0.01, 8, 8);
      lobuleGeom.scale(0.8, 1.3, 0.8);
      const lobule = new THREE.Mesh(lobuleGeom, materials.skin);
      lobule.position.set(0, -0.026, 0);
      earGroup.add(lobule);

      earGroup.position.set(earX, 0.05, -0.01);
      return earGroup;
    };
    head.add(createEar(true));
    head.add(createEar(false));

    // 5d. True 3D Sculpted Nose (Bridge, Tip, Nostril Flares)
    const noseGroup = new THREE.Group();
    // Nasal Bridge
    const bridgeGeom = new THREE.ConeGeometry(0.014, 0.05, 6);
    bridgeGeom.scale(0.75, 1.0, 1.1);
    const bridgeMesh = new THREE.Mesh(bridgeGeom, materials.skin);
    bridgeMesh.rotation.x = Math.PI * 0.52;
    bridgeMesh.position.set(0, 0.01, 0.02);
    noseGroup.add(bridgeMesh);

    // Nasal Tip
    const noseTipGeom = new THREE.SphereGeometry(0.012, 10, 10);
    const noseTip = new THREE.Mesh(noseTipGeom, materials.skin);
    noseTip.position.set(0, -0.012, 0.042);
    noseGroup.add(noseTip);

    // Left and Right Alar Lobules (Nostril Wings)
    const nostrilGeom = new THREE.SphereGeometry(0.0075, 8, 8);
    const leftNostril = new THREE.Mesh(nostrilGeom, materials.skin);
    leftNostril.position.set(0.012, -0.014, 0.036);
    noseGroup.add(leftNostril);

    const rightNostril = new THREE.Mesh(nostrilGeom, materials.skin);
    rightNostril.position.set(-0.012, -0.014, 0.036);
    noseGroup.add(rightNostril);

    // Nostril Hollows (Subtle dark shading)
    const hollowMat = new THREE.MeshStandardMaterial({ color: 0x1c120c, roughness: 0.9 });
    const hollowGeom = new THREE.BoxGeometry(0.004, 0.002, 0.005);
    const leftHollow = new THREE.Mesh(hollowGeom, hollowMat);
    leftHollow.position.set(0.007, -0.018, 0.036);
    noseGroup.add(leftHollow);

    const rightHollow = new THREE.Mesh(hollowGeom, hollowMat);
    rightHollow.position.set(-0.007, -0.018, 0.036);
    noseGroup.add(rightHollow);

    noseGroup.position.set(0, 0.055, 0.095);
    head.add(noseGroup);

    // 5e. True 3D Sculpted Lips & Mouth
    const mouthGroup = new THREE.Group();
    // Upper Lip with Cupid's bow contour
    const upperLipGeom = new THREE.TorusGeometry(0.022, 0.0055, 8, 14, Math.PI * 0.9);
    upperLipGeom.scale(1.2, 0.8, 1.0);
    const upperLip = new THREE.Mesh(upperLipGeom, lipsMat);
    upperLip.rotation.x = Math.PI * 0.35;
    upperLip.rotation.z = -Math.PI * 0.45;
    upperLip.position.set(0, 0.006, 0.008);
    mouthGroup.add(upperLip);

    // Lower Lip
    const lowerLipGeom = new THREE.CylinderGeometry(0.006, 0.006, 0.032, 10);
    lowerLipGeom.rotateZ(Math.PI * 0.5);
    lowerLipGeom.scale(1.0, 0.75, 1.2);
    const lowerLip = new THREE.Mesh(lowerLipGeom, lipsMat);
    lowerLip.position.set(0, -0.008, 0.006);
    mouthGroup.add(lowerLip);

    mouthGroup.position.set(0, 0.006, 0.115);
    head.add(mouthGroup);

    // 5f. Realistic 3D Eyeballs, Sclera, Iris, Pupil, Lids & Brows
    const createEyeAssembly = (isLeft: boolean) => {
      const eyeGroup = new THREE.Group();
      const eyeX = isLeft ? 0.042 : -0.042;

      // Eyeball Sclera
      const eyeSphere = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 16), scleraMat);
      eyeGroup.add(eyeSphere);

      // Iris & Pupil Dome (front facing)
      const irisGeom = new THREE.SphereGeometry(0.015, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const iris = new THREE.Mesh(irisGeom, materials.eyes);
      iris.rotation.x = Math.PI * 0.5;
      iris.position.set(0, 0, 0.016);
      eyeGroup.add(iris);

      // Specular Corneal Highlight
      const highlightMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.05,
        metalness: 0.1,
      });
      const highlight = new THREE.Mesh(new THREE.SphereGeometry(0.003, 8, 8), highlightMat);
      highlight.position.set(isLeft ? 0.005 : -0.005, 0.006, 0.022);
      eyeGroup.add(highlight);

      // Upper Eyelid Fold
      const lidGeom = new THREE.TorusGeometry(0.024, 0.0045, 8, 14, Math.PI * 0.85);
      lidGeom.scale(1.2, 0.85, 1.0);
      const upperLid = new THREE.Mesh(lidGeom, materials.skin);
      upperLid.rotation.z = isLeft ? -0.1 : 0.1;
      upperLid.position.set(0, 0.008, 0.012);
      eyeGroup.add(upperLid);

      eyeGroup.position.set(eyeX, 0.068, 0.102);
      return eyeGroup;
    };
    head.add(createEyeAssembly(true));
    head.add(createEyeAssembly(false));

    // Sculpted 3D Eyebrows
    const browMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hairColor),
      roughness: 0.75,
      metalness: 0.05,
    });
    const browGeom = new THREE.BoxGeometry(0.042, 0.008, 0.006);

    const leftBrow = new THREE.Mesh(browGeom, browMat);
    leftBrow.rotation.z = -0.14;
    leftBrow.position.set(0.046, 0.098, 0.116);
    head.add(leftBrow);

    const rightBrow = new THREE.Mesh(browGeom, browMat);
    rightBrow.rotation.z = 0.14;
    rightBrow.position.set(-0.046, 0.098, 0.116);
    head.add(rightBrow);

    // True 3D sculpted facial features (eyes, nose, lips, cheekbones, ears) — no flat 2D photo decal

    // 5g. Volumetric 3D Hairstyles
    if (isBoy) {
      // Modern Layered Crop / Sweep
      const hairBaseGeom = new THREE.SphereGeometry(0.134, 20, 20);
      hairBaseGeom.scale(0.94, 1.06, 1.05);
      const hairMesh = new THREE.Mesh(hairBaseGeom, materials.hair);
      hairMesh.position.set(0, 0.095, -0.015);
      head.add(hairMesh);

      // Sculpted 3D Bangs & Strands across Forehead
      const bangGeom = new THREE.ConeGeometry(0.038, 0.09, 8);
      for (let i = -3; i <= 3; i++) {
        const bang = new THREE.Mesh(bangGeom, materials.hair);
        bang.rotation.x = Math.PI * 0.32;
        bang.rotation.z = i * 0.14;
        bang.position.set(i * 0.028, 0.142, 0.105);
        head.add(bang);
      }
    } else {
      // Girl: Volumetric Crown Hair + High Stylish Ponytail + Explorer Beret
      const hairBaseGeom = new THREE.SphereGeometry(0.138, 20, 20);
      const hairMesh = new THREE.Mesh(hairBaseGeom, materials.hair);
      hairMesh.position.set(0, 0.095, 0);
      head.add(hairMesh);

      // High Ponytail Cluster at Back
      const ponytailGeom = new THREE.CylinderGeometry(0.038, 0.08, 0.36, 12);
      const ponytail = new THREE.Mesh(ponytailGeom, materials.hair);
      ponytail.rotation.x = -Math.PI * 0.36;
      ponytail.position.set(0, 0.095, -0.17);
      head.add(ponytail);

      // Military / Tactical Explorer Cap (from girl_face.jpg)
      const capMat = new THREE.MeshStandardMaterial({ color: 0x182428, roughness: 0.82 });
      // Cap Crown
      const capCrownGeom = new THREE.CylinderGeometry(0.136, 0.142, 0.075, 20);
      const capCrown = new THREE.Mesh(capCrownGeom, capMat);
      capCrown.position.set(0, 0.17, 0.01);
      head.add(capCrown);

      // Cap Visor / Brim
      const visorGeom = new THREE.CylinderGeometry(0.142, 0.155, 0.016, 20, 1, false, -Math.PI * 0.36, Math.PI * 0.72);
      const capVisor = new THREE.Mesh(visorGeom, capMat);
      capVisor.rotation.x = 0.16;
      capVisor.position.set(0, 0.145, 0.085);
      head.add(capVisor);

      // Golden Winged Scarab Emblem on Cap Front
      const scarabMat = new THREE.MeshStandardMaterial({ color: 0xdfb141, metalness: 0.88, roughness: 0.22 });
      const scarabCenter = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), scarabMat);
      scarabCenter.position.set(0, 0.175, 0.144);
      head.add(scarabCenter);

      const wingGeom = new THREE.BoxGeometry(0.038, 0.012, 0.006);
      const wingMesh = new THREE.Mesh(wingGeom, scarabMat);
      wingMesh.position.set(0, 0.175, 0.144);
      head.add(wingMesh);
    }

    // =========================================================================
    // 6. ARTICULATED 5-FINGER HANDS & CONTOURED ARMS
    // =========================================================================
    // Helper to build realistic 5-finger hand
    const buildArticulatedHand = (isLeft: boolean): THREE.Group => {
      const handGroup = new THREE.Group();
      const handedness = isLeft ? 1 : -1;

      // 6a. Anatomical Palm Body
      const palmGeom = new THREE.BoxGeometry(0.062, 0.026, 0.072);
      const palmMesh = new THREE.Mesh(palmGeom, materials.skin);
      palmMesh.position.set(0.028 * handedness, 0, 0);
      handGroup.add(palmMesh);

      // Thenar Eminence (Thumb muscle pad at base of palm)
      const thenarGeom = new THREE.SphereGeometry(0.016, 8, 8);
      thenarGeom.scale(1.2, 0.8, 1.4);
      const thenarMesh = new THREE.Mesh(thenarGeom, materials.skin);
      thenarMesh.position.set(0.015 * handedness, -0.005, -0.018);
      handGroup.add(thenarMesh);

      // 6b. Opposable Thumb (2 Articulated Segments)
      const thumbGroup = new THREE.Group();
      thumbGroup.position.set(0.018 * handedness, 0.004, -0.022);
      thumbGroup.rotation.y = handedness * Math.PI * 0.28; // Opposable rotation
      thumbGroup.rotation.z = -handedness * 0.22;

      // Thumb Proximal Phalange
      const thumb1Geom = new THREE.CylinderGeometry(0.007, 0.0065, 0.026, 8);
      thumb1Geom.rotateZ(Math.PI * 0.5 * handedness);
      const thumb1 = new THREE.Mesh(thumb1Geom, materials.skin);
      thumb1.position.set(0.013 * handedness, 0, 0);
      thumbGroup.add(thumb1);

      // Thumb Distal Phalange with slight inward curve
      const thumb2Geom = new THREE.CylinderGeometry(0.0062, 0.0055, 0.020, 8);
      thumb2Geom.rotateZ(Math.PI * 0.5 * handedness);
      const thumb2 = new THREE.Mesh(thumb2Geom, materials.skin);
      thumb2.position.set(0.032 * handedness, -0.002, 0.004);
      thumbGroup.add(thumb2);
      handGroup.add(thumbGroup);

      // 6c. Four Articulated Fingers (Index, Middle, Ring, Pinky)
      // Natural ergonomic resting curl parameters
      const fingerParams = [
        { name: 'Index', zOffset: 0.024, len1: 0.024, len2: 0.018, rad: 0.0062, curl: 0.22 },
        { name: 'Middle', zOffset: 0.008, len1: 0.028, len2: 0.020, rad: 0.0065, curl: 0.18 },
        { name: 'Ring', zOffset: -0.008, len1: 0.025, len2: 0.018, rad: 0.0062, curl: 0.24 },
        { name: 'Pinky', zOffset: -0.024, len1: 0.020, len2: 0.014, rad: 0.0052, curl: 0.30 },
      ];

      fingerParams.forEach((f) => {
        const fingerGroup = new THREE.Group();
        fingerGroup.position.set(0.058 * handedness, 0, f.zOffset);

        // Proximal Segment
        const seg1Geom = new THREE.CylinderGeometry(f.rad, f.rad * 0.9, f.len1, 8);
        seg1Geom.rotateZ(Math.PI * 0.5 * handedness);
        const seg1 = new THREE.Mesh(seg1Geom, materials.skin);
        seg1.position.set(f.len1 * 0.5 * handedness, 0, 0);
        fingerGroup.add(seg1);

        // Distal Segment (curled inward in natural resting posture)
        const seg2Geom = new THREE.CylinderGeometry(f.rad * 0.88, f.rad * 0.75, f.len2, 8);
        seg2Geom.rotateZ(Math.PI * 0.5 * handedness);
        const seg2 = new THREE.Mesh(seg2Geom, materials.skin);
        seg2.rotation.y = -handedness * f.curl;
        seg2.position.set((f.len1 + f.len2 * 0.45) * handedness, -0.002, f.len2 * 0.2);
        fingerGroup.add(seg2);

        handGroup.add(fingerGroup);
      });

      return handGroup;
    };

    // Deltoid Shoulder Caps
    const deltoidGeom = new THREE.SphereGeometry(0.072, 14, 14);
    deltoidGeom.scale(1.1, 1.2, 0.9);

    const leftDeltoid = new THREE.Mesh(deltoidGeom, materials.jacket);
    leftDeltoid.position.set(0.06, 0, 0);
    leftShoulder.add(leftDeltoid);

    const rightDeltoid = new THREE.Mesh(deltoidGeom, materials.jacket);
    rightDeltoid.position.set(-0.06, 0, 0);
    rightShoulder.add(rightDeltoid);

    // Contoured Arms (Biceps/Triceps & Forearms) + Smooth Anatomical Joints
    const upperArmGeom = new THREE.CylinderGeometry(0.054, 0.046, 0.24, 18);
    upperArmGeom.rotateZ(Math.PI * 0.5);

    const lowerArmGeom = new THREE.CylinderGeometry(0.046, 0.036, 0.22, 18);
    lowerArmGeom.rotateZ(Math.PI * 0.5);

    const elbowJointGeom = new THREE.SphereGeometry(0.044, 14, 14);
    const wristJointGeom = new THREE.SphereGeometry(0.034, 12, 12);

    // Left Arm Meshes
    const leftUpperArmMesh = new THREE.Mesh(upperArmGeom, materials.jacket);
    leftUpperArmMesh.position.set(0.12, 0, 0);
    leftUpperArmMesh.castShadow = true;
    leftUpperArm.add(leftUpperArmMesh);

    const leftElbowJoint = new THREE.Mesh(elbowJointGeom, materials.skin);
    leftElbowJoint.castShadow = true;
    leftLowerArm.add(leftElbowJoint);

    const leftLowerArmMesh = new THREE.Mesh(lowerArmGeom, materials.skin);
    leftLowerArmMesh.position.set(0.11, 0, 0);
    leftLowerArmMesh.castShadow = true;
    leftLowerArm.add(leftLowerArmMesh);

    const leftWristJoint = new THREE.Mesh(wristJointGeom, materials.skin);
    leftHand.add(leftWristJoint);

    // Smartwatch on Left Wrist
    const watchGeom = new THREE.TorusGeometry(0.044, 0.012, 8, 16);
    const watchMesh = new THREE.Mesh(watchGeom, materials.accessories);
    watchMesh.rotation.y = Math.PI * 0.5;
    watchMesh.position.set(0.08, 0, 0);
    leftLowerArm.add(watchMesh);

    // Digital Screen Display on Watch
    const screenGeom = new THREE.CylinderGeometry(0.018, 0.018, 0.01, 12);
    screenGeom.rotateZ(Math.PI * 0.5);
    const screenMesh = new THREE.Mesh(screenGeom, materials.accessories);
    screenMesh.position.set(0.08, 0.042, 0);
    leftLowerArm.add(screenMesh);

    // Left Articulated Hand
    const leftHandMesh = buildArticulatedHand(true);
    leftHandMesh.position.set(0.03, 0, 0);
    leftHand.add(leftHandMesh);

    // Right Arm Meshes
    const rightUpperArmMesh = new THREE.Mesh(upperArmGeom, materials.jacket);
    rightUpperArmMesh.position.set(-0.12, 0, 0);
    rightUpperArmMesh.castShadow = true;
    rightUpperArm.add(rightUpperArmMesh);

    const rightElbowJoint = new THREE.Mesh(elbowJointGeom, materials.skin);
    rightElbowJoint.castShadow = true;
    rightLowerArm.add(rightElbowJoint);

    const rightLowerArmMesh = new THREE.Mesh(lowerArmGeom, materials.skin);
    rightLowerArmMesh.position.set(-0.11, 0, 0);
    rightLowerArmMesh.castShadow = true;
    rightLowerArm.add(rightLowerArmMesh);

    const rightWristJoint = new THREE.Mesh(wristJointGeom, materials.skin);
    rightHand.add(rightWristJoint);

    // Right Articulated Hand
    const rightHandMesh = buildArticulatedHand(false);
    rightHandMesh.position.set(-0.03, 0, 0);
    rightHand.add(rightHandMesh);

    // =========================================================================
    // 7. ANATOMICALLY CONTOURED LEGS & HIGH-TOP EXPLORER FOOTWEAR
    // =========================================================================
    // Thighs (Quadriceps Contouring)
    const upperLegGeom = new THREE.CylinderGeometry(0.078, 0.062, 0.42, 14);
    upperLegGeom.scale(1.0, 1.0, 1.08);
    upperLegGeom.translate(0, -0.21, 0);

    // Calves (Gastrocnemius Contouring)
    const lowerLegGeom = new THREE.CylinderGeometry(0.064, 0.050, 0.42, 14);
    lowerLegGeom.scale(1.0, 1.0, 1.05);
    lowerLegGeom.translate(0, -0.21, 0);

    // Thigh Side Cargo Bellows Pockets
    const cargoPocketGeom = new THREE.BoxGeometry(0.045, 0.12, 0.11);
    const cargoFlapGeom = new THREE.BoxGeometry(0.048, 0.03, 0.114);

    // Knee Patella Articulation Caps
    const kneeCapGeom = new THREE.SphereGeometry(0.034, 10, 10);
    kneeCapGeom.scale(1.0, 1.2, 0.7);

    // High-Top Explorer Boots / Sneakers Builder
    const buildExplorerBoot = (): THREE.Group => {
      const bootGroup = new THREE.Group();

      // Lugged Rubber Outsole with Tread
      const soleGeom = new THREE.BoxGeometry(0.12, 0.035, 0.25);
      const sole = new THREE.Mesh(soleGeom, bootRubberMat);
      sole.position.set(0, -0.02, 0.05);
      sole.castShadow = true;
      bootGroup.add(sole);

      // Cushioned Midsole Layer
      const midGeom = new THREE.BoxGeometry(0.115, 0.02, 0.245);
      const midsole = new THREE.Mesh(midGeom, bootMidsoleMat);
      midsole.position.set(0, 0.005, 0.05);
      bootGroup.add(midsole);

      // Main Shoe Upper Body
      const upperGeom = new THREE.BoxGeometry(0.11, 0.08, 0.23);
      const upper = new THREE.Mesh(upperGeom, materials.shoes);
      upper.position.set(0, 0.05, 0.045);
      upper.castShadow = true;
      bootGroup.add(upper);

      // Reinforced Toe Bumper Cap
      const toeBumperGeom = new THREE.SphereGeometry(0.055, 12, 10);
      toeBumperGeom.scale(1.0, 0.7, 1.1);
      const toeBumper = new THREE.Mesh(toeBumperGeom, bootRubberMat);
      toeBumper.position.set(0, 0.03, 0.135);
      bootGroup.add(toeBumper);

      // Padded Tongue & Ankle Collar
      const tongueGeom = new THREE.BoxGeometry(0.07, 0.08, 0.03);
      tongueGeom.rotateX(0.35);
      const tongue = new THREE.Mesh(tongueGeom, materials.shoes);
      tongue.position.set(0, 0.09, 0.07);
      bootGroup.add(tongue);

      // Cross-Lacing System
      const laceGeom = new THREE.CylinderGeometry(0.003, 0.003, 0.055);
      laceGeom.rotateZ(Math.PI * 0.5);
      for (let i = 0; i < 4; i++) {
        const lace = new THREE.Mesh(laceGeom, lacesMat);
        lace.position.set(0, 0.055 + i * 0.018, 0.075 - i * 0.015);
        bootGroup.add(lace);
      }

      return bootGroup;
    };

    // Left Leg Assemblies
    const leftUpperLegMesh = new THREE.Mesh(upperLegGeom, materials.pants);
    leftUpperLegMesh.castShadow = true;
    leftUpperLeg.add(leftUpperLegMesh);

    // Left Cargo Pocket
    const leftCargo = new THREE.Mesh(cargoPocketGeom, materials.pants);
    leftCargo.position.set(0.085, -0.18, 0);
    leftUpperLeg.add(leftCargo);
    const leftCargoFlap = new THREE.Mesh(cargoFlapGeom, materials.pants);
    leftCargoFlap.position.set(0.086, -0.115, 0);
    leftUpperLeg.add(leftCargoFlap);

    // Left Knee Patella
    const leftKnee = new THREE.Mesh(kneeCapGeom, materials.pants);
    leftKnee.position.set(0, -0.41, 0.055);
    leftUpperLeg.add(leftKnee);

    const leftLowerLegMesh = new THREE.Mesh(lowerLegGeom, materials.pants);
    leftLowerLegMesh.castShadow = true;
    leftLowerLeg.add(leftLowerLegMesh);

    const leftBoot = buildExplorerBoot();
    leftFoot.add(leftBoot);

    // Right Leg Assemblies
    const rightUpperLegMesh = new THREE.Mesh(upperLegGeom, materials.pants);
    rightUpperLegMesh.castShadow = true;
    rightUpperLeg.add(rightUpperLegMesh);

    // Right Cargo Pocket
    const rightCargo = new THREE.Mesh(cargoPocketGeom, materials.pants);
    rightCargo.position.set(-0.085, -0.18, 0);
    rightUpperLeg.add(rightCargo);
    const rightCargoFlap = new THREE.Mesh(cargoFlapGeom, materials.pants);
    rightCargoFlap.position.set(-0.086, -0.115, 0);
    rightUpperLeg.add(rightCargoFlap);

    // Right Knee Patella
    const rightKnee = new THREE.Mesh(kneeCapGeom, materials.pants);
    rightKnee.position.set(0, -0.41, 0.055);
    rightUpperLeg.add(rightKnee);

    const rightLowerLegMesh = new THREE.Mesh(lowerLegGeom, materials.pants);
    rightLowerLegMesh.castShadow = true;
    rightLowerLeg.add(rightLowerLegMesh);

    const rightBoot = buildExplorerBoot();
    rightFoot.add(rightBoot);

    root.add(rootBone);

    // Dedicated subtle Character Fill Light (prevents any dark shadows on the player model)
    const charLight = new THREE.PointLight(0xfff7ed, 0.75, 4.5);
    charLight.position.set(0, 1.4, 0.8);
    root.add(charLight);

    // Relaxed Natural A-Pose Default (natural arm hang)
    leftUpperArm.rotation.z = -Math.PI * 0.42;
    rightUpperArm.rotation.z = Math.PI * 0.42;

    // =========================================================================
    // 8. BIOMECHANICALLY ACCURATE ANIMATION CLIPS
    // =========================================================================
    const clips = ProceduralCharacterBuilder.generateAnimationClips(scaleY);
    const mixer = new THREE.AnimationMixer(root);
    const actions: Record<string, THREE.AnimationAction> = {};
    for (const clip of clips) {
      actions[clip.name] = mixer.clipAction(clip);
    }

    if (actions.idle) {
      actions.idle.play();
    }

    return {
      root,
      bones,
      skeleton,
      materials,
      mixer,
      actions,
      currentActionName: 'idle',
    };
  }

  /**
   * Generates smooth, biomechanically accurate humanoid animation clips programmatically.
   * Includes realistic diaphragmatic breathing, gait double-bounce, pelvic rotation,
   * arm counter-swing, and athletic sprint postures.
   */
  public static generateAnimationClips(scaleY: number = 1.0): THREE.AnimationClip[] {
    const clips: THREE.AnimationClip[] = [];
    const baseHipsY = 0.94 * scaleY;

    // --- 1. IDLE CLIP (Natural Diaphragmatic Breathing & Pelvic Weight Shift) ---
    {
      const times = [0, 1.6, 3.2];
      const pHips = [
        0, baseHipsY, 0,
        0.012, baseHipsY - 0.008, 0, // subtle weight shift to right leg
        0, baseHipsY, 0,
      ];
      const qHips = [
        0, 0, 0, 1,
        0, 0.015, -0.01, 0.9998,
        0, 0, 0, 1,
      ];
      const qChest = [
        0, 0, 0, 1,
        0.035, 0, 0, 0.9994, // Inhale expansion
        0, 0, 0, 1,
      ];
      const qHead = [
        0, 0, 0, 1,
        -0.02, 0.025, 0, 0.9994, // Natural gaze micro-scan
        0, 0, 0, 1,
      ];
      const qLeftArm = [
        0, 0, -0.62, 0.784,
        0, 0, -0.59, 0.807,
        0, 0, -0.62, 0.784,
      ];
      const qRightArm = [
        0, 0, 0.62, 0.784,
        0, 0, 0.59, 0.807,
        0, 0, 0.62, 0.784,
      ];

      const tracks = [
        new THREE.VectorKeyframeTrack('Hips.position', times, pHips),
        new THREE.QuaternionKeyframeTrack('Hips.quaternion', times, qHips),
        new THREE.QuaternionKeyframeTrack('Chest.quaternion', times, qChest),
        new THREE.QuaternionKeyframeTrack('Head.quaternion', times, qHead),
        new THREE.QuaternionKeyframeTrack('LeftUpperArm.quaternion', times, qLeftArm),
        new THREE.QuaternionKeyframeTrack('RightUpperArm.quaternion', times, qRightArm),
      ];
      clips.push(new THREE.AnimationClip('idle', 3.2, tracks));
    }

    // --- 2. WALK CLIP (1.2s Natural Human Gait Cycle with Double Bounce) ---
    {
      const times = [0, 0.3, 0.6, 0.9, 1.2];

      // Pelvic double bounce (lowest at passing phase, highest at midstance)
      const pHips = [
        0, baseHipsY, 0,
        0, baseHipsY - 0.025, 0,
        0, baseHipsY, 0,
        0, baseHipsY - 0.025, 0,
        0, baseHipsY, 0,
      ];

      // Pelvic axial rotation (hips swivel toward forward leg)
      const qHips = [
        0, 0.05, 0, 0.9987,
        0, 0, 0, 1.0,
        0, -0.05, 0, 0.9987,
        0, 0, 0, 1.0,
        0, 0.05, 0, 0.9987,
      ];

      // Spine & chest counter-rotation for natural human balance
      const qChest = [
        0, -0.04, 0, 0.9992,
        0, 0, 0, 1.0,
        0, 0.04, 0, 0.9992,
        0, 0, 0, 1.0,
        0, -0.04, 0, 0.9992,
      ];

      // Left leg swing (hip flexion / extension)
      const qLeftLeg = [
        0.36, 0, 0, 0.933,   // Forward heel strike
        0.05, 0, 0, 0.998,   // Passing
        -0.30, 0, 0, 0.954,  // Backward toe push-off
        0.18, 0, 0, 0.983,   // Knee swing forward
        0.36, 0, 0, 0.933,   // Loop
      ];

      // Right leg swing (inverted 180° phase)
      const qRightLeg = [
        -0.30, 0, 0, 0.954,  // Backward toe push-off
        0.18, 0, 0, 0.983,   // Knee swing forward
        0.36, 0, 0, 0.933,   // Forward heel strike
        0.05, 0, 0, 0.998,   // Passing
        -0.30, 0, 0, 0.954,  // Loop
      ];

      // Reciprocal arm counter-swing with natural elbow flexion
      const qLeftArm = [
        -0.28, 0, -0.56, 0.778, // Swing back
        0.0, 0, -0.62, 0.784,
        0.32, 0, -0.54, 0.776,  // Swing forward
        0.0, 0, -0.62, 0.784,
        -0.28, 0, -0.56, 0.778,
      ];
      const qRightArm = [
        0.32, 0, 0.54, 0.776,   // Swing forward
        0.0, 0, 0.62, 0.784,
        -0.28, 0, 0.56, 0.778,  // Swing back
        0.0, 0, 0.62, 0.784,
        0.32, 0, 0.54, 0.776,
      ];

      const tracks = [
        new THREE.VectorKeyframeTrack('Hips.position', times, pHips),
        new THREE.QuaternionKeyframeTrack('Hips.quaternion', times, qHips),
        new THREE.QuaternionKeyframeTrack('Chest.quaternion', times, qChest),
        new THREE.QuaternionKeyframeTrack('LeftUpperLeg.quaternion', times, qLeftLeg),
        new THREE.QuaternionKeyframeTrack('RightUpperLeg.quaternion', times, qRightLeg),
        new THREE.QuaternionKeyframeTrack('LeftUpperArm.quaternion', times, qLeftArm),
        new THREE.QuaternionKeyframeTrack('RightUpperArm.quaternion', times, qRightArm),
      ];
      clips.push(new THREE.AnimationClip('walk', 1.2, tracks));
    }

    // --- 3. RUN CLIP (0.8s Dynamic Sprint Cycle) ---
    {
      const times = [0, 0.2, 0.4, 0.6, 0.8];

      const pHips = [
        0, baseHipsY, 0,
        0, baseHipsY - 0.045, 0,
        0, baseHipsY + 0.015, 0,
        0, baseHipsY - 0.045, 0,
        0, baseHipsY, 0,
      ];

      // Athletic forward trunk lean (~12 degrees)
      const qSpine = [
        0.14, 0, 0, 0.99,
        0.14, 0, 0, 0.99,
        0.14, 0, 0, 0.99,
        0.14, 0, 0, 0.99,
        0.14, 0, 0, 0.99,
      ];

      // High knee drive and dynamic push-back
      const qLeftLeg = [
        0.68, 0, 0, 0.733,   // High forward knee
        0.0, 0, 0, 1.0,
        -0.58, 0, 0, 0.814,  // Powerful push-back
        0.15, 0, 0, 0.988,
        0.68, 0, 0, 0.733,
      ];
      const qRightLeg = [
        -0.58, 0, 0, 0.814,  // Powerful push-back
        0.15, 0, 0, 0.988,
        0.68, 0, 0, 0.733,   // High forward knee
        0.0, 0, 0, 1.0,
        -0.58, 0, 0, 0.814,
      ];

      // Bent elbows (~75°) pumping aggressively along sagittal plane
      const qLeftArm = [
        -0.62, 0, -0.42, 0.662,
        0.0, 0, -0.58, 0.814,
        0.65, 0, -0.40, 0.645,
        0.0, 0, -0.58, 0.814,
        -0.62, 0, -0.42, 0.662,
      ];
      const qRightArm = [
        0.65, 0, 0.40, 0.645,
        0.0, 0, 0.58, 0.814,
        -0.62, 0, 0.42, 0.662,
        0.0, 0, 0.58, 0.814,
        0.65, 0, 0.40, 0.645,
      ];

      const tracks = [
        new THREE.VectorKeyframeTrack('Hips.position', times, pHips),
        new THREE.QuaternionKeyframeTrack('Spine.quaternion', times, qSpine),
        new THREE.QuaternionKeyframeTrack('LeftUpperLeg.quaternion', times, qLeftLeg),
        new THREE.QuaternionKeyframeTrack('RightUpperLeg.quaternion', times, qRightLeg),
        new THREE.QuaternionKeyframeTrack('LeftUpperArm.quaternion', times, qLeftArm),
        new THREE.QuaternionKeyframeTrack('RightUpperArm.quaternion', times, qRightArm),
      ];
      clips.push(new THREE.AnimationClip('run', 0.8, tracks));
    }

    // --- 4. WALK BACK CLIP (1.2s Backward Stepping Kinematics) ---
    {
      const times = [0, 0.3, 0.6, 0.9, 1.2];
      const pHips = [
        0, baseHipsY, 0,
        0, baseHipsY - 0.02, 0,
        0, baseHipsY, 0,
        0, baseHipsY - 0.02, 0,
        0, baseHipsY, 0,
      ];
      const qLeftLeg = [
        -0.26, 0, 0, 0.965,
        0.0, 0, 0, 1.0,
        0.28, 0, 0, 0.96,
        0.0, 0, 0, 1.0,
        -0.26, 0, 0, 0.965,
      ];
      const qRightLeg = [
        0.28, 0, 0, 0.96,
        0.0, 0, 0, 1.0,
        -0.26, 0, 0, 0.965,
        0.0, 0, 0, 1.0,
        0.28, 0, 0, 0.96,
      ];
      const qLeftArm = [
        0.22, 0, -0.58, 0.78,
        0.0, 0, -0.62, 0.784,
        -0.20, 0, -0.58, 0.79,
        0.0, 0, -0.62, 0.784,
        0.22, 0, -0.58, 0.78,
      ];
      const qRightArm = [
        -0.20, 0, 0.58, 0.79,
        0.0, 0, 0.62, 0.784,
        0.22, 0, 0.58, 0.78,
        0.0, 0, 0.62, 0.784,
        -0.20, 0, 0.58, 0.79,
      ];

      const tracks = [
        new THREE.VectorKeyframeTrack('Hips.position', times, pHips),
        new THREE.QuaternionKeyframeTrack('LeftUpperLeg.quaternion', times, qLeftLeg),
        new THREE.QuaternionKeyframeTrack('RightUpperLeg.quaternion', times, qRightLeg),
        new THREE.QuaternionKeyframeTrack('LeftUpperArm.quaternion', times, qLeftArm),
        new THREE.QuaternionKeyframeTrack('RightUpperArm.quaternion', times, qRightArm),
      ];
      clips.push(new THREE.AnimationClip('walk_back', 1.2, tracks));
    }

    // --- 5. JUMP AIR CLIP (Mid-Air Tuck & Balance) ---
    {
      const times = [0, 0.5, 1.0];
      const qLeftLeg = [
        0.42, 0, 0, 0.907,
        0.48, 0, 0, 0.877,
        0.42, 0, 0, 0.907,
      ];
      const qRightLeg = [
        0.36, 0, 0, 0.932,
        0.42, 0, 0, 0.907,
        0.36, 0, 0, 0.932,
      ];
      const qLeftArm = [
        -0.28, 0, -0.72, 0.635,
        -0.34, 0, -0.75, 0.56,
        -0.28, 0, -0.72, 0.635,
      ];
      const qRightArm = [
        -0.28, 0, 0.72, 0.635,
        -0.34, 0, 0.75, 0.56,
        -0.28, 0, 0.72, 0.635,
      ];

      const tracks = [
        new THREE.QuaternionKeyframeTrack('LeftUpperLeg.quaternion', times, qLeftLeg),
        new THREE.QuaternionKeyframeTrack('RightUpperLeg.quaternion', times, qRightLeg),
        new THREE.QuaternionKeyframeTrack('LeftUpperArm.quaternion', times, qLeftArm),
        new THREE.QuaternionKeyframeTrack('RightUpperArm.quaternion', times, qRightArm),
      ];
      clips.push(new THREE.AnimationClip('jump_air', 1.0, tracks));
    }

    // --- 6. INTERACT CLIP (Forward Arm Extension & Button Tap) ---
    {
      const times = [0, 0.4, 0.8, 1.2];
      const qSpine = [
        0, 0, 0, 1,
        0.05, 0, 0, 0.998, // slight forward lean
        0.06, 0, 0, 0.998,
        0, 0, 0, 1,
      ];
      const qRightArm = [
        0, 0, 0.62, 0.784,
        0.84, -0.18, 0.08, 0.50, // Reach forward
        0.92, -0.12, 0.04, 0.38, // Touch / tap
        0, 0, 0.62, 0.784,       // Return
      ];
      const tracks = [
        new THREE.QuaternionKeyframeTrack('Spine.quaternion', times, qSpine),
        new THREE.QuaternionKeyframeTrack('RightUpperArm.quaternion', times, qRightArm),
      ];
      clips.push(new THREE.AnimationClip('interact', 1.2, tracks));
    }

    // --- 7. TURN LEFT & TURN RIGHT CLIPS ---
    {
      const times = [0, 0.4, 0.8];
      const qHipsL = [
        0, 0, 0, 1,
        0, 0.18, 0, 0.983,
        0, 0, 0, 1,
      ];
      const qHipsR = [
        0, 0, 0, 1,
        0, -0.18, 0, 0.983,
        0, 0, 0, 1,
      ];
      clips.push(new THREE.AnimationClip('turn_left', 0.8, [
        new THREE.QuaternionKeyframeTrack('Hips.quaternion', times, qHipsL),
      ]));
      clips.push(new THREE.AnimationClip('turn_right', 0.8, [
        new THREE.QuaternionKeyframeTrack('Hips.quaternion', times, qHipsR),
      ]));
    }

    // --- 8. CELEBRATE & SUCCESS CLIPS (Victorious Arm Raise) ---
    {
      const times = [0, 0.5, 1.0, 1.5];
      const qLeftArm = [
        0, 0, -0.62, 0.784,
        0.82, 0, -0.32, 0.48, // Raised high
        0.88, 0, -0.35, 0.35,
        0, 0, -0.62, 0.784,
      ];
      const qRightArm = [
        0, 0, 0.62, 0.784,
        0.82, 0, 0.32, 0.48,  // Raised high
        0.88, 0, 0.35, 0.35,
        0, 0, 0.62, 0.784,
      ];
      const qHead = [
        0, 0, 0, 1,
        -0.12, 0, 0, 0.992, // Tilted back happily
        -0.15, 0, 0, 0.988,
        0, 0, 0, 1,
      ];
      const tracks = [
        new THREE.QuaternionKeyframeTrack('LeftUpperArm.quaternion', times, qLeftArm),
        new THREE.QuaternionKeyframeTrack('RightUpperArm.quaternion', times, qRightArm),
        new THREE.QuaternionKeyframeTrack('Head.quaternion', times, qHead),
      ];
      clips.push(new THREE.AnimationClip('celebrate', 1.5, tracks));
      clips.push(new THREE.AnimationClip('success', 1.5, tracks));
    }

    // --- 9. FAILURE CLIP (Dejected Slump & Head Shake) ---
    {
      const times = [0, 0.6, 1.2, 1.8];
      const qSpine = [
        0, 0, 0, 1,
        0.18, 0, 0, 0.983,
        0.18, 0, 0, 0.983,
        0, 0, 0, 1,
      ];
      const qHead = [
        0, 0, 0, 1,
        0.20, 0.16, 0, 0.966,  // Head down & turned right
        0.20, -0.16, 0, 0.966, // Head down & turned left
        0, 0, 0, 1,
      ];
      const tracks = [
        new THREE.QuaternionKeyframeTrack('Spine.quaternion', times, qSpine),
        new THREE.QuaternionKeyframeTrack('Head.quaternion', times, qHead),
      ];
      clips.push(new THREE.AnimationClip('failure', 1.8, tracks));
    }

    // --- 10. SIT CLIP ---
    {
      const times = [0, 1.0];
      const pHips = [
        0, 0.55 * scaleY, 0,
        0, 0.55 * scaleY, 0,
      ];
      const qLeftLeg = [
        0.707, 0, 0, 0.707, // 90 degree hip bend
        0.707, 0, 0, 0.707,
      ];
      const qRightLeg = [
        0.707, 0, 0, 0.707,
        0.707, 0, 0, 0.707,
      ];
      const tracks = [
        new THREE.VectorKeyframeTrack('Hips.position', times, pHips),
        new THREE.QuaternionKeyframeTrack('LeftUpperLeg.quaternion', times, qLeftLeg),
        new THREE.QuaternionKeyframeTrack('RightUpperLeg.quaternion', times, qRightLeg),
      ];
      clips.push(new THREE.AnimationClip('sit', 1.0, tracks));
    }

    return clips;
  }

  /**
   * Builds the 3D Virtual Teacher (Professor Rayan) for the Remediation Hall
   * using the upgraded anatomical human character architecture.
   */
  public static buildVirtualTeacher(): CharacterRig {
    const teacher = ProceduralCharacterBuilder.buildCharacter('boy', {
      skinTone: '#c68642',
      eyeColor: '#1e3a8a',
      hairColor: '#0f172a',
    });

    // Style into professional educator: Navy tailored blazer & smart glasses
    teacher.materials.jacket.color.setHex(0x1e293b); // Navy blazer
    teacher.materials.shirt.color.setHex(0xffffff);  // Crisp white shirt
    teacher.materials.pants.color.setHex(0x475569);  // Slate trousers
    teacher.materials.shoes.color.setHex(0x0f172a);  // Dress shoes

    // Add smart educator glasses
    const glassesFrameGeom = new THREE.TorusGeometry(0.024, 0.003, 8, 16);
    const glassesMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.2 });

    const leftLens = new THREE.Mesh(glassesFrameGeom, glassesMat);
    leftLens.position.set(0.042, 0.07, 0.118);
    teacher.bones.Head.add(leftLens);

    const rightLens = new THREE.Mesh(glassesFrameGeom, glassesMat);
    rightLens.position.set(-0.042, 0.07, 0.118);
    teacher.bones.Head.add(rightLens);

    // Glasses bridge
    const bridgeGeom = new THREE.CylinderGeometry(0.003, 0.003, 0.03);
    bridgeGeom.rotateZ(Math.PI * 0.5);
    const bridge = new THREE.Mesh(bridgeGeom, glassesMat);
    bridge.position.set(0, 0.07, 0.119);
    teacher.bones.Head.add(bridge);

    return teacher;
  }
}
