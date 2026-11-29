import * as THREE from 'three';

export interface PortalShaderOptions {
  primaryColor: THREE.Color;
  secondaryColor: THREE.Color;
  coreColor: THREE.Color;
  swirlSpeed?: number;
  pulseSpeed?: number;
  texture?: THREE.Texture | null;
}

export function createPortalEnergyMaterial(options: PortalShaderOptions): THREE.ShaderMaterial {
  const {
    primaryColor,
    secondaryColor,
    coreColor,
    swirlSpeed = 1.5,
    pulseSpeed = 2.0,
    texture = null,
  } = options;

  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPrimaryColor: { value: primaryColor },
      uSecondaryColor: { value: secondaryColor },
      uCoreColor: { value: coreColor },
      uSwirlSpeed: { value: swirlSpeed },
      uPulseSpeed: { value: pulseSpeed },
      uEnergyActive: { value: 1.0 },
      uTexture: { value: texture },
      uHasTexture: { value: texture ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;
      uniform float uTime;
      uniform float uPulseSpeed;

      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        
        // Subtle vertex displacement for organic fluid energy feel
        float displacement = sin(position.x * 4.0 + uTime * uPulseSpeed) * 
                             cos(position.y * 4.0 + uTime * uPulseSpeed) * 0.04;
        vec3 newPosition = position + normal * displacement;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;
      
      uniform float uTime;
      uniform vec3 uPrimaryColor;
      uniform vec3 uSecondaryColor;
      uniform vec3 uCoreColor;
      uniform float uSwirlSpeed;
      uniform float uPulseSpeed;
      uniform float uEnergyActive;
      uniform sampler2D uTexture;
      uniform float uHasTexture;

      void main() {
        vec2 centeredUv = vUv - 0.5;
        float dist = length(centeredUv);
        
        // Polar coordinates for vortex swirl
        float angle = atan(centeredUv.y, centeredUv.x);
        float spiral = angle + dist * 7.0 - uTime * uSwirlSpeed;
        
        // Concentric waves & energy interference
        float rings = sin(dist * 28.0 - uTime * uPulseSpeed * 2.0);
        float swirlPattern = sin(spiral * 5.0) * 0.5 + 0.5;
        float intensity = mix(swirlPattern, rings * 0.5 + 0.5, 0.4);
        
        // Radial color transition from core to edge
        vec3 finalColor = mix(uCoreColor, uPrimaryColor, smoothstep(0.0, 0.35, dist));
        finalColor = mix(finalColor, uSecondaryColor, smoothstep(0.3, 0.5, dist));
        
        // Sample authentic supplied portal energy texture if present
        if (uHasTexture > 0.5) {
          float rotAngle = -uTime * (uSwirlSpeed * 0.6);
          float cosA = cos(rotAngle);
          float sinA = sin(rotAngle);
          vec2 rotUv = vec2(
            centeredUv.x * cosA - centeredUv.y * sinA + 0.5,
            centeredUv.x * sinA + centeredUv.y * cosA + 0.5
          );
          vec4 sampleTex = texture2D(uTexture, rotUv);
          
          // Enhanced dynamic lightning arcs and concentric glyph rings
          vec3 texRgb = sampleTex.rgb;
          float texLuma = dot(texRgb, vec3(0.299, 0.587, 0.114));
          
          // Multiply with primary/core glow
          vec3 energyArcs = texRgb * (uCoreColor * 1.5 + uPrimaryColor * 0.8);
          finalColor = mix(finalColor, energyArcs, clamp(texLuma * 1.4, 0.0, 1.0));
        }
        
        // Bright energetic core
        float coreGlow = 1.0 - smoothstep(0.0, 0.22, dist);
        finalColor += uCoreColor * coreGlow * 1.6;
        
        // Edge fade
        float alpha = smoothstep(0.5, 0.44, dist) * uEnergyActive;
        
        gl_FragColor = vec4(finalColor * (0.8 + 0.4 * intensity), alpha * 0.95);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

