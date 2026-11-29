import * as THREE from 'three';

export function createWaterMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeepColor: { value: new THREE.Color(0x064e3b) },      // Deep emerald
      uSurfaceColor: { value: new THREE.Color(0x38bdf8) },   // Bright cyan sunlit surface
      uFoamColor: { value: new THREE.Color(0xf0fdf4) },      // Soft white foam
      uFlowDirection: { value: new THREE.Vector2(0.3, 0.7) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      uniform float uTime;
      uniform vec2 uFlowDirection;

      void main() {
        vUv = uv;
        
        // Multi-harmonic gentle water undulation
        float wave1 = sin(position.x * 0.8 + position.z * 0.5 + uTime * 1.5) * 0.08;
        float wave2 = cos(position.x * 1.6 - position.z * 1.2 + uTime * 2.1) * 0.04;
        vec3 displaced = position + vec3(0.0, wave1 + wave2, 0.0);
        
        // Compute approximate normal
        vec3 normalEstimate = normalize(vec3(-wave1 * 0.5, 1.0, -wave2 * 0.5));
        vNormal = normalize(normalMatrix * normalEstimate);
        
        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uSurfaceColor;
      uniform vec3 uFoamColor;

      void main() {
        // Fresnel calculation for water reflectivity
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0);
        
        // Dual ripple pattern
        float ripple1 = sin(vUv.x * 32.0 + uTime * 1.8) * cos(vUv.y * 32.0 + uTime * 1.4);
        float ripple2 = sin((vUv.x - vUv.y) * 44.0 - uTime * 2.2);
        float ripple = (ripple1 + ripple2) * 0.5;
        
        // Blend colors
        vec3 waterColor = mix(uDeepColor, uSurfaceColor, fresnel * 0.75 + ripple * 0.15);
        
        // Foam crests
        float foamFactor = smoothstep(0.4, 0.55, ripple);
        waterColor = mix(waterColor, uFoamColor, foamFactor * 0.35);
        
        // Sun specular highlight
        vec3 sunDir = normalize(vec3(0.4, 0.9, 0.3));
        vec3 halfDir = normalize(sunDir + viewDir);
        float specular = pow(max(dot(normal, halfDir), 0.0), 64.0);
        waterColor += vec3(1.0, 0.98, 0.9) * specular * 0.8;
        
        gl_FragColor = vec4(waterColor, 0.88);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

