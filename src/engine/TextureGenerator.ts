import * as THREE from 'three';

export class TextureGenerator {
  /**
   * Generates a high-detail seamless grass & soil terrain texture.
   */
  public static createGrassTexture(width = 1024, height = 1024): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    // Base rich meadow green
    ctx.fillStyle = '#1e5f38';
    ctx.fillRect(0, 0, width, height);

    // Multi-octave organic noise
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const n1 = Math.sin(x * 0.05) * Math.cos(y * 0.05);
        const n2 = Math.sin(x * 0.2 + y * 0.15) * 0.5;
        const n3 = (Math.random() - 0.5) * 0.3;
        const noise = (n1 + n2 + n3 + 1.5) / 3.0;

        // Blend between deep forest green (#14482a) and vibrant clover (#22c55e)
        data[idx] = Math.floor(20 + noise * 45);     // R
        data[idx + 1] = Math.floor(80 + noise * 115); // G
        data[idx + 2] = Math.floor(30 + noise * 40);  // B
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);

    // Draw realistic grass blades
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4000; i++) {
      const gx = Math.random() * width;
      const gy = Math.random() * height;
      const len = 4 + Math.random() * 8;
      const angle = (Math.random() - 0.5) * 0.8;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.sin(angle) * len, gy - Math.cos(angle) * len);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(16, 16);
    return texture;
  }

  /**
   * Generates a seamless futuristic cyberpunk pavement floor with neon circuit lines.
   */
  public static createSciFiPavementTexture(width = 1024, height = 1024): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    // Dark obsidian carbon base
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Hexagonal / Square panel grid
    const tileSize = 64;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;

    for (let x = 0; x < width; x += tileSize) {
      for (let y = 0; y < height; y += tileSize) {
        ctx.strokeRect(x + 2, y + 2, tileSize - 4, tileSize - 4);
      }
    }

    // Glowing Neon Cyan and Magenta Circuit Conduit Tracks
    ctx.shadowBlur = 12;
    ctx.lineWidth = 3;

    // Cyan Traces
    ctx.strokeStyle = '#00f0ff';
    ctx.shadowColor = '#00f0ff';
    for (let i = 0; i < 8; i++) {
      const y = (i + 1) * 128;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width * 0.4, y);
      ctx.lineTo(width * 0.45, y + 32);
      ctx.lineTo(width, y + 32);
      ctx.stroke();
    }

    // Magenta Traces
    ctx.strokeStyle = '#ff007f';
    ctx.shadowColor = '#ff007f';
    for (let i = 0; i < 8; i++) {
      const x = (i + 1) * 128;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height * 0.35);
      ctx.lineTo(x + 32, height * 0.4);
      ctx.lineTo(x + 32, height);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(12, 12);
    return texture;
  }

  /**
   * Generates modern civic stone pavers texture.
   */
  public static createStonePaversTexture(width = 512, height = 512): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    // Mortar background
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, width, height);

    // Individual textured paving stones
    const stoneW = 64;
    const stoneH = 32;
    let row = 0;

    for (let y = 0; y < height; y += stoneH + 4) {
      const xOffset = (row % 2 === 0) ? 0 : stoneW / 2;
      for (let x = -stoneW / 2; x < width + stoneW; x += stoneW + 4) {
        const brightness = 140 + Math.floor(Math.random() * 40);
        ctx.fillStyle = `rgb(${brightness}, ${brightness + 4}, ${brightness + 8})`;
        ctx.fillRect(x + xOffset, y, stoneW, stoneH);
      }
      row++;
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 8);
    return texture;
  }

  /**
   * Generates realistic fabric micro-weave texture for explorer jackets & clothes.
   */
  public static createFabricTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = '#cccccc';
    ctx.lineWidth = 1;
    for (let i = 0; i < 128; i += 4) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(6, 6);
    return texture;
  }

  /**
   * Generates high-detail realistic eye iris texture with pupil and corneal reflection.
   */
  public static createEyeIrisTexture(colorHex = '#2563eb'): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Sclera white
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 256);

    const cx = 128;
    const cy = 128;
    const radius = 80;

    // Iris outer ring
    const irisGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
    irisGrad.addColorStop(0, '#1e3a8a');
    irisGrad.addColorStop(0.5, colorHex);
    irisGrad.addColorStop(0.9, '#0f172a');
    irisGrad.addColorStop(1.0, '#020617');

    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    // Radiating iris fibers
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.5;
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22);
      ctx.lineTo(cx + Math.cos(a) * radius * 0.9, cy + Math.sin(a) * radius * 0.9);
      ctx.stroke();
    }

    // Pupil
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Specular light highlight reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(cx + 16, cy - 16, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(cx - 14, cy + 14, 6, 0, Math.PI * 2);
    ctx.fill();

    return new THREE.CanvasTexture(canvas);
  }
}

