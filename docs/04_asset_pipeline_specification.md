# 4. Asset Generation Pipeline & 3D Specification

## 4.1 Free-First Budget Policy & AI Tool Routing

In strict accordance with the master project guidelines:
1. **Zero Unauthorized Costs**: No paid API credits, subscriptions, or pay-per-generation tools will ever be invoked without prior explicit user consent.
2. **Prioritized Free & Open-Source Tools**:
   - **Procedural 3D Generators**: Built-in Three.js parametric & procedural geometries, CSG operations, custom GLSL shaders (energy core, water, neon grids).
   - **Open Models & Repositories**: Standard Khronos Group sample GLTFs, CC0 assets, Mixamo humanoid-compatible rigs, and procedural mesh synthesis scripts.
   - **Image & Texture References**: Local procedural noise/canvas generators, CSS gradients, SVG UI decals, and integrated free AI image generation where available.
   - **Audio Synthesis**: Web Audio API procedural sound engine generating crisp, zero-latency footsteps, ambient wind, cybernetic portal resonance, and achievement fanfares.

---

## 4.2 3D Model Technical Standards

| Parameter | Standard / Constraint |
|:---|:---|
| **File Format** | Binary glTF (`.glb`) with embedded buffers and Draco/Meshopt compression |
| **World Scale** | 1 Unit = 1.0 Meter; Player Character Height = 1.70 Meters |
| **Coordinate System** | Right-handed Y-Up (Three.js standard: +X Right, +Y Up, +Z Backward) |
| **Polygon Budget (Characters)** | 10,000 – 25,000 triangles (LOD0), 4,000 – 8,000 triangles (LOD1) |
| **Polygon Budget (Environment Chunk)**| 30,000 – 60,000 triangles per active visible chunk |
| **Material Standard** | Metallic-Roughness PBR (`MeshStandardMaterial` / `MeshPhysicalMaterial`) |
| **Texture Resolution** | 1024x1024 or 2048x2048 PNG/JPG, packed ORM (Occlusion, Roughness, Metallic) |
| **Skeleton Hierarchy** | Humanoid standard: `Hips`, `Spine`, `Spine1`, `Chest`, `Neck`, `Head`, `LeftShoulder`... |

---

## 4.3 Required Asset Catalog & Manifest

### A. Player Characters (Male & Female)
- **Base Geometry**: Humanoid stylized realistic anatomy suitable for ages 13–16 (explorer/adventurer attire).
- **Customization Slots**:
  - `BodyMesh`: Base skin tone material parameter (`#f5d0ba`, `#e0ac69`, `#c68642`, `#8d5524`, `#3d2314`).
  - `FaceMesh`: Morph targets for nose, jaw, chin, eye scale.
  - `HairMeshes`: 6 interchangeable styles (Short crop, Spiky, Ponytail, Bob, Curly afro, Braids) with color tinting.
  - `ClothingMeshes`:
    - Jackets/Hoodies (Explorer vest, Cyber tech jacket, Modern windbreaker).
    - Shirts (Basic crewneck, Utility polo, Holographic tee).
    - Pants (Cargo explorer trousers, Cyber jeans, Athletic joggers).
    - Shoes (Hiking boots, High-top sneakers, Cyber runners).
    - Accessories (Explorer goggles, Smartwatch, Utility backpack, Gloves).
- **Animations (Clip Catalog)**:
  1. `idle`: Breathing, subtle weight shift (loop).
  2. `walk`: Natural 1.2 m/s forward stride (loop).
  3. `run`: Dynamic 3.5 m/s sprint (loop).
  4. `jump_start`: Knee bend & upward launch.
  5. `jump_air`: Mid-air hovering pose.
  6. `jump_land`: Impact compression & recovery.
  7. `interact`: Hand reach & button push gesture.
  8. `sit`: Bending knees into seated resting posture on benches.
  9. `success`: Fist pump & joyous nod.
  10. `failure`: Disappointed head shake.
  11. `celebrate`: Two-handed victory cheer.

### B. UX Region — Natural Modern City
- **Terrain**: Undulating hills, grassy meadows, stone pedestrian walkways, asphalt roads.
- **Vegetation**: Oak trees, pine trees, flowering bushes, water reeds, flower beds.
- **Water Features**: Flowing river with normal-mapped reflective water shader, tranquil lake, rock waterfall.
- **Architecture**: Modern low-rise glass-and-steel institutional buildings, open public libraries, civic plazas.
- **Props**: Ergonomic wooden benches, clean streetlights, user journey milestone markers, recycling bins.

### C. UI Region — Futuristic Technology City
- **Skyscrapers**: Sleek geometric towers with glowing window patterns and vertical neon light strips.
- **Roadways**: Elevated illuminated glass skywalks, suspended maglev paths, neon street crosswalks.
- **Holograms & Stations**: Floating translucent UI panels, glowing wireframe glyphs, interactive digital design kiosks.
- **Lighting**: Deep indigo and violet ambient lighting contrasted with vivid cyan (`#00f0ff`) and magenta (`#ff007f`) neon highlights.

### D. The Twin Circular Portals
1. **UX Entrance Portal**:
   - Polished brushed titanium outer frame with organic leaf-like filigree.
   - Dual counter-rotating mechanical rings.
   - Vibrant emerald/cyan swirling energy vortex shader (`#00e676` to `#00b0ff`).
   - Gentle floating green particle embers.
2. **UI Entrance Portal**:
   - Dark matte carbon-fiber geometric outer frame with hex-mesh plating.
   - Triple counter-rotating angular mechanical rings.
   - Intense magenta/electric-blue grid energy core (`#d500f9` to `#2979ff`).
   - High-energy digital pixel spark particles.

### E. Collectibles & Economy Props
- **Treasure Chests**:
  - `Common Chest`: Weathered bronze trim, wooden crate body. Contains 10–25 Coins.
  - `Rare Chest`: Silver polished filigree, sapphire gemstone lock. Contains 50–100 Coins, 5 Gems.
  - `Legendary Chest`: Ornate gold casing, pulsing purple energy crystal lock. Contains 250 Coins, 25 Gems, 1 Master Key.
- **Floating Tokens**: 3D spinning gold coins, multifaceted cut gems, ornate skeleton keys.

---

## 4.4 Asset Manifest Schema (`asset-manifest.json`)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "AssetManifest",
  "type": "object",
  "properties": {
    "assets": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "name", "category", "path", "status", "format"],
        "properties": {
          "id": { "type": "string" },
          "name": { "type": "string" },
          "category": { "enum": ["character", "environment_ux", "environment_ui", "portal", "prop", "audio", "texture"] },
          "tool": { "type": "string" },
          "source": { "type": "string" },
          "path": { "type": "string" },
          "format": { "enum": ["glb", "gltf", "png", "jpg", "mp3", "wav", "procedural"] },
          "polyCount": { "type": "integer" },
          "rigged": { "type": "boolean" },
          "animated": { "type": "boolean" },
          "status": { "enum": ["Generated", "Integrated", "Tested_Approved"] }
        }
      }
    }
  }
}
```

