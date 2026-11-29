import * as THREE from 'three';
import { WeatherType } from '../types/world';
import { createSkyAtmosphereMaterial } from './shaders/SkyAtmosphereShader';

export class WeatherManager {
  private scene: THREE.Scene;
  private dirLight: THREE.DirectionalLight;
  private ambientLight: THREE.AmbientLight;
  private hemiLight: THREE.HemisphereLight;
  private skyMesh: THREE.Mesh;
  private skyMaterial: THREE.ShaderMaterial;

  private rainParticles: THREE.Points | null = null;
  private rainCount: number = 2500;

  public timeOfDay: number = 12.0; // 12.0 = Noon
  public weather: WeatherType = 'clear';
  public dayNightCycleSpeed: number = 0.05; // hours per second (approx 8 min full cycle)

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // 1. Natural Outdoor Lighting Pipeline
    // Natural Hemisphere Light: Sky Blue from above (0xdbeafe), Earth/Grass warm bounce from below (0x334d28)
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3d5236, 0.85);
    this.hemiLight.position.set(0, 50, 0);
    scene.add(this.hemiLight);

    // Soft Ambient Light for shadow tinting
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(this.ambientLight);

    // Sunlight (High intensity, natural warm tint, wide high-res shadow coverage)
    this.dirLight = new THREE.DirectionalLight(0xfffdf5, 2.0);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 4096;
    this.dirLight.shadow.mapSize.height = 4096;
    this.dirLight.shadow.camera.near = 0.5;
    this.dirLight.shadow.camera.far = 400;
    const d = 90;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -0.0003;
    this.dirLight.shadow.normalBias = 0.02;
    scene.add(this.dirLight);

    // 2. Procedural & Panoramic Sky Atmosphere Dome
    const skyGeom = new THREE.SphereGeometry(700, 32, 16);
    this.skyMaterial = createSkyAtmosphereMaterial();
    this.skyMesh = new THREE.Mesh(skyGeom, this.skyMaterial);
    scene.add(this.skyMesh);

    // 3. Fog (Soft distance horizon atmospheric haze)
    scene.fog = new THREE.FogExp2(0xcfe2f7, 0.0018);

    // 4. Initialize Rain Particles
    this.initRainParticles();
  }

  private initRainParticles() {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(this.rainCount * 3);

    for (let i = 0; i < this.rainCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 1] = Math.random() * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 80;
    }
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0x93c5fd,
      size: 0.18,
      transparent: true,
      opacity: 0.65,
    });

    this.rainParticles = new THREE.Points(geom, mat);
    this.rainParticles.visible = false;
    this.scene.add(this.rainParticles);
  }

  public setWeather(weather: WeatherType) {
    this.weather = weather;
    if (this.rainParticles) {
      this.rainParticles.visible = weather === 'rain';
    }

    if (weather === 'fog') {
      this.scene.fog = new THREE.FogExp2(0x94a3b8, 0.015);
    } else if (weather === 'rain') {
      this.scene.fog = new THREE.FogExp2(0x475569, 0.008);
    } else {
      this.scene.fog = new THREE.FogExp2(0x0f172a, 0.002);
    }
  }

  public setTimeOfDay(hour: number) {
    this.timeOfDay = ((hour % 24) + 24) % 24;
  }

  public update(delta: number, playerPos: THREE.Vector3) {
    // Progress day/night cycle
    if (this.dayNightCycleSpeed > 0) {
      this.timeOfDay = (this.timeOfDay + delta * this.dayNightCycleSpeed) % 24;
    }

    // Convert time (0-24) to sun orbit angle (radians)
    // 6:00 = sunrise, 12:00 = noon, 18:00 = sunset, 0:00 = midnight
    const sunAngle = ((this.timeOfDay - 6) / 24) * Math.PI * 2;
    const sunDist = 120;

    const sunX = Math.cos(sunAngle) * sunDist;
    const sunY = Math.sin(sunAngle) * sunDist;
    const sunZ = Math.sin(sunAngle * 0.5) * 35; // slight seasonal tilt

    this.dirLight.position.set(playerPos.x + sunX, Math.max(-10, sunY), playerPos.z + sunZ);
    this.dirLight.target.position.copy(playerPos);
    this.dirLight.target.updateMatrixWorld();

    // Pass sun direction to sky shader
    const sunDirNorm = new THREE.Vector3(sunX, sunY, sunZ).normalize();
    this.skyMaterial.uniforms.uSunPosition.value.copy(sunDirNorm);
    this.skyMaterial.uniforms.uDayTime.value = this.timeOfDay / 24.0;
    this.skyMaterial.uniforms.uTime.value += delta;
    this.skyMesh.position.copy(playerPos);

    // Dynamic light color & intensity shifts
    if (sunY > 15) {
      // Natural Vibrant Daylight Base
      let sunColorHex = 0xfffbf2;
      let hemiSkyHex = 0xdbeafe;
      let hemiGroundHex = 0x3d5236;
      let fogColorHex = 0xcfe2f7;

      // Region-Adaptive Atmospheric Calibration based on Player Coordinates
      if (playerPos.z < -50) {
        // UX Realm: Warm botanical daylight & rich emerald-earth ground bounce
        sunColorHex = 0xfffbee;
        hemiSkyHex = 0xd1fae5;
        hemiGroundHex = 0x166534;
        fogColorHex = 0xdcfce7;
      } else if (playerPos.z > 50) {
        // UI Realm: Cool high-tech cyber daylight with subtle cyan tint & dark obsidian ground bounce
        sunColorHex = 0xf0fdfa;
        hemiSkyHex = 0xe0f2fe;
        hemiGroundHex = 0x0f172a;
        fogColorHex = 0x1e293b;
      } else if (playerPos.x > 75) {
        // Remediation Hall: Focused academic amphitheater lighting
        sunColorHex = 0xfffdf0;
        hemiSkyHex = 0xfef3c7;
        hemiGroundHex = 0x1e293b;
        fogColorHex = 0xf1f5f9;
      }

      // Smooth delta-interpolated transitions between realms
      const blendSpeed = 1.0 - Math.exp(-4.0 * delta);
      this.dirLight.color.lerp(new THREE.Color(sunColorHex), blendSpeed);
      this.dirLight.intensity = 2.0;

      this.ambientLight.color.lerp(new THREE.Color(0xffffff), blendSpeed);
      this.ambientLight.intensity = 0.45;

      this.hemiLight.color.lerp(new THREE.Color(hemiSkyHex), blendSpeed);
      this.hemiLight.groundColor.lerp(new THREE.Color(hemiGroundHex), blendSpeed);
      this.hemiLight.intensity = 0.85;

      if (this.weather === 'clear' && this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.lerp(new THREE.Color(fogColorHex), blendSpeed);
        this.scene.fog.density = playerPos.z > 50 ? 0.0022 : 0.0018;
      }
    } else if (sunY > -5) {
      // Warm Golden Hour Sunset / Sunrise
      this.dirLight.color.setHex(0xfb923c);
      this.dirLight.intensity = 1.3;
      this.ambientLight.color.setHex(0xfed7aa);
      this.ambientLight.intensity = 0.35;
      this.hemiLight.color.setHex(0xf472b6);
      this.hemiLight.groundColor.setHex(0x451a03);
      this.hemiLight.intensity = 0.65;
      if (this.weather === 'clear') {
        this.scene.fog = new THREE.FogExp2(0xf87171, 0.0022);
      }
    } else {
      // Nighttime with cool moonlight and glowing city atmosphere
      this.dirLight.color.setHex(0x7dd3fc);
      this.dirLight.intensity = 0.55; // Enough to preserve visibility!
      this.ambientLight.color.setHex(0x1e293b);
      this.ambientLight.intensity = 0.45;
      this.hemiLight.color.setHex(0x38bdf8);
      this.hemiLight.groundColor.setHex(0x0f172a);
      this.hemiLight.intensity = 0.5;
      if (this.weather === 'clear') {
        this.scene.fog = new THREE.FogExp2(0x0f172a, 0.0025);
      }
    }

    // Rain Particle animation
    if (this.rainParticles && this.weather === 'rain') {
      this.rainParticles.position.x = playerPos.x;
      this.rainParticles.position.z = playerPos.z;

      const posAttr = this.rainParticles.geometry.attributes.position;
      for (let i = 0; i < this.rainCount; i++) {
        let y = posAttr.getY(i) - delta * 24.0;
        if (y < 0) {
          y = 35 + Math.random() * 5;
        }
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }
  }
}

