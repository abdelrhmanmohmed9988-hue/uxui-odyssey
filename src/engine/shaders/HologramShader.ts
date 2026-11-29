import * as THREE from 'three';

export interface HologramShaderOptions {
  color?: THREE.Color;
  scanlineDensity?: number;
  fresnelPower?: number;
}

export function createHologramMaterial(options: HologramShaderOptions = {}): THREE.ShaderMaterial {
  const {
    color = new THREE.Color(0x00f0ff),
    scanlineDensity = 40.0,
    fresnelPower = 2.5,
  } = options;

  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: color },
      uScanlineDensity: { value: scanlineDensity },
      uFresnelPower: { value: fresnelPower },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPosition;

      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uScanlineDensity;
      uniform float uFresnelPower;

      void main() {
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        
        // Rim / Fresnel edge lighting
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), uFresnelPower);
        
        // Animated scanlines
        float scanline = sin((vUv.y - uTime * 0.4) * uScanlineDensity) * 0.5 + 0.5;
        
        // Horizontal flicker jitter
        float glitch = sin(uTime * 14.0 + vUv.y * 100.0) > 0.98 ? 0.2 : 0.0;
        
        float alpha = (fresnel * 0.7 + scanline * 0.3 + glitch) * 0.85;
        vec3 finalColor = uColor * (1.0 + fresnel * 1.5 + glitch);
        
        gl_FragColor = vec4(finalColor, alpha);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

