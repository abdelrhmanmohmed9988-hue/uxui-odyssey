import * as THREE from 'three';

export interface SkyAtmosphereOptions {
  skyTexture?: THREE.Texture | null;
}

export function createSkyAtmosphereMaterial(options?: SkyAtmosphereOptions): THREE.ShaderMaterial {
  const skyTexture = options?.skyTexture || null;

  return new THREE.ShaderMaterial({
    uniforms: {
      uSunPosition: { value: new THREE.Vector3(0, 1, 0) },
      uDayTime: { value: 0.5 }, // 0.0 to 1.0 (0.5 = noon)
      uTime: { value: 0.0 },
      uSkyTexture: { value: skyTexture },
      uHasSkyTexture: { value: skyTexture ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPosition;
      uniform vec3 uSunPosition;
      uniform float uDayTime;
      uniform float uTime;
      uniform sampler2D uSkyTexture;
      uniform float uHasSkyTexture;

      // 2D Noise for organic volumetric cloud layers
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        vec2 shift = vec2(100.0);
        mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
        for (int i = 0; i < 5; ++i) {
          v += a * noise(p);
          p = rot * p * 2.0 + shift;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldPosition);
        vec3 sunDir = normalize(uSunPosition);
        
        float cosTheta = dot(dir, sunDir);
        float height = max(dir.y, 0.001);
        
        // Physical Rayleigh & Mie Atmospheric Scattering Approximation
        // Natural vibrant daytime azure
        vec3 dayZenith = vec3(0.18, 0.48, 0.92); // Vivid crisp sky blue
        vec3 dayHorizon = vec3(0.72, 0.86, 0.98); // Soft warm cyan-white haze
        
        // Rich golden hour sunrise/sunset
        vec3 sunsetZenith = vec3(0.24, 0.18, 0.45);
        vec3 sunsetHorizon = vec3(0.98, 0.52, 0.20);
        
        // Deep midnight with subtle atmospheric glow
        vec3 nightZenith = vec3(0.02, 0.04, 0.10);
        vec3 nightHorizon = vec3(0.08, 0.12, 0.22);
        
        float sunElevation = sunDir.y;
        vec3 currentZenith;
        vec3 currentHorizon;
        
        if (sunElevation > 0.10) {
          float t = clamp((sunElevation - 0.10) / 0.35, 0.0, 1.0);
          currentZenith = mix(vec3(0.20, 0.38, 0.75), dayZenith, t);
          currentHorizon = mix(vec3(0.85, 0.78, 0.70), dayHorizon, t);
        } else if (sunElevation > -0.08) {
          float t = (sunElevation + 0.08) / 0.18;
          currentZenith = mix(sunsetZenith, vec3(0.20, 0.38, 0.75), t);
          currentHorizon = mix(sunsetHorizon, vec3(0.85, 0.78, 0.70), t);
        } else {
          float t = clamp((sunElevation + 0.22) / 0.14, 0.0, 1.0);
          currentZenith = mix(nightZenith, sunsetZenith, t);
          currentHorizon = mix(nightHorizon, sunsetHorizon, t);
        }
        
        // Smooth atmospheric vertical perspective with natural horizon glow
        vec3 skyColor = mix(currentHorizon, currentZenith, pow(height, 0.55));
        
        // Solar Disc & Forward Mie Scattering Halo
        if (sunElevation > -0.08) {
          float sunDisc = smoothstep(0.9992, 0.9998, cosTheta);
          skyColor += vec3(1.0, 0.98, 0.90) * sunDisc * 5.0;
          
          float sunCorona = pow(max(cosTheta, 0.0), 12.0);
          skyColor += vec3(1.0, 0.88, 0.65) * sunCorona * 0.55;
        }
        
        // Realistic Moving Cumulus Clouds (Planar projection with time drift)
        if (dir.y > 0.04) {
          vec2 skyPlane = dir.xz / (dir.y + 0.12);
          vec2 cloudUv = skyPlane * 0.35 + vec2(uTime * 0.015, uTime * 0.008);
          float cloudDensity = fbm(cloudUv);
          
          float cloudMask = smoothstep(0.48, 0.72, cloudDensity);
          vec3 cloudColor = vec3(0.98, 0.99, 1.0);
          
          // Sunset lighting tint on clouds
          if (sunElevation < 0.25 && sunElevation > -0.05) {
            cloudColor = mix(vec3(1.0, 0.6, 0.3), cloudColor, max(0.0, sunElevation * 4.0));
          } else if (sunElevation <= -0.05) {
            cloudColor = vec3(0.1, 0.12, 0.2); // Night dark clouds
          }
          
          float fadeHorizon = smoothstep(0.04, 0.25, dir.y);
          skyColor = mix(skyColor, cloudColor, cloudMask * fadeHorizon * 0.65);
        }
        
        // Night Sky Stars & Detailed Radiant Moon Disc
        if (sunElevation < 0.08) {
          float nightStrength = clamp((0.08 - sunElevation) / 0.2, 0.0, 1.0);
          
          // Twinkling Starfield
          vec3 starCoord = dir * 220.0;
          float star = step(0.997, hash(floor(starCoord.xy + starCoord.z * 17.0)));
          skyColor += vec3(0.95, 0.98, 1.0) * star * nightStrength * 1.8;
          
          // Radiant Moon Disc
          float moonCosTheta = dot(dir, -sunDir);
          float moonDisc = smoothstep(0.9986, 0.9994, moonCosTheta);
          skyColor += vec3(0.9, 0.95, 1.0) * moonDisc * 4.0 * nightStrength;
        }
        
        gl_FragColor = vec4(skyColor, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
}
