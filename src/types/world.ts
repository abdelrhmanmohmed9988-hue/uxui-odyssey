export type WorldRegion = 'ux' | 'ui' | 'hub' | 'remediation';

export type WeatherType = 'clear' | 'partly_cloudy' | 'rain' | 'fog';

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'auto';

export interface WorldSettings {
  timeOfDay: number; // 0 to 24 hours (e.g. 12.0 = noon, 0.0 = midnight)
  dayNightCycleSpeed: number; // 0 = paused, 1 = normal
  weather: WeatherType;
  graphicsQuality: GraphicsQuality;
  shadowsEnabled: boolean;
  bloomEnabled: boolean;
  fov: number;
}

export interface PortalState {
  id: 'ux_portal' | 'ui_portal';
  targetRegion: WorldRegion;
  position: [number, number, number];
  isActive: boolean;
  rotationSpeed: number;
  energyLevel: number;
}

