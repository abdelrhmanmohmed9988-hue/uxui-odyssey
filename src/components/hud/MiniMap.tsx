import React from 'react';
import { usePlayerStore } from '../../stores/usePlayerStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { Navigation, MapPin } from 'lucide-react';

interface MiniMapProps {
  onOpenMap: () => void;
}

export const MiniMap: React.FC<MiniMapProps> = ({ onOpenMap }) => {
  const { position, rotation, currentRegion } = usePlayerStore();
  const { language } = useSettingsStore();
  const isArabic = language === 'ar';

  const [px, , pz] = position;

  // Radar mapping scale
  const radarSize = 110;
  const halfRadar = radarSize / 2;
  const scale = 0.35; // 1 unit in 3D world = 0.35 pixels in minimap

  // Key landmark positions in 3D world
  const landmarks = [
    { name: isArabic ? 'ساحة البداية' : 'Hub', x: 0, z: 0, color: '#38bdf8' },
    { name: isArabic ? 'بوابة UX' : 'UX Gate', x: 0, z: -40, color: '#10b981' },
    { name: isArabic ? 'بوابة UI' : 'UI Gate', x: 0, z: 40, color: '#06b6d4' },
    { name: isArabic ? 'قاعة UX' : 'UX Hall', x: 0, z: -100, color: '#34d399' },
    { name: isArabic ? 'برج UI' : 'UI Tower', x: 0, z: 100, color: '#22d3ee' },
  ];

  return (
    <div
      onClick={onOpenMap}
      className="relative w-28 h-28 rounded-2xl overflow-hidden hud-panel border-2 border-theme-border-accent shadow-2xl cursor-pointer group transition-transform hover:scale-105 active:scale-95"
      title={isArabic ? 'اضغط لفتح الخريطة الكاملة' : 'Click to open Full World Map'}
    >
      {/* Background Radar Grid */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md">
        {/* Concentric distance rings */}
        <div className="absolute inset-2 rounded-full border border-theme-accent/20" />
        <div className="absolute inset-6 rounded-full border border-theme-accent/30" />
        <div className="absolute inset-10 rounded-full border border-theme-accent/40" />

        {/* Crosshair axes */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-theme-accent/20 -translate-x-1/2" />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-theme-accent/20 -translate-y-1/2" />

        {/* Rotating Radar Sweep Line */}
        <div
          className="absolute inset-0 origin-center pointer-events-none"
          style={{
            background: 'conic-gradient(from 0deg, transparent 0deg, transparent 300deg, rgba(6, 182, 212, 0.25) 360deg)',
            animation: 'spin 4s linear infinite',
          }}
        />
      </div>

      {/* Landmarks relative to player */}
      <div className="absolute inset-0 pointer-events-none">
        {landmarks.map((lm, idx) => {
          const dx = (lm.x - px) * scale;
          const dz = (lm.z - pz) * scale;
          const posX = halfRadar + dx;
          const posY = halfRadar + dz;

          // Only render if inside bounds
          if (posX < 4 || posX > radarSize - 4 || posY < 4 || posY > radarSize - 4) return null;

          return (
            <div
              key={idx}
              className="absolute w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulse shadow-sm"
              style={{
                left: `${posX}px`,
                top: `${posY}px`,
                backgroundColor: lm.color,
                boxShadow: `0 0 6px ${lm.color}`,
              }}
            />
          );
        })}
      </div>

      {/* Center: Player Arrow with Orientation */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        style={{
          transform: `translate(-50%, -50%) rotate(${rotation}rad)`,
          transition: 'transform 0.08s linear',
        }}
      >
        <Navigation className="w-4 h-4 text-theme-accent fill-theme-accent drop-shadow-[0_0_8px_rgba(255,78,0,0.8)]" />
      </div>

      {/* Region Badge overlay at bottom */}
      <div className="absolute bottom-1 inset-x-1 bg-black/75 backdrop-blur-sm rounded-lg py-0.5 text-center pointer-events-none border border-theme-border/40">
        <span className="text-[9px] font-bold tracking-wider text-theme-accent uppercase font-mono">
          {currentRegion === 'ux'
            ? (isArabic ? 'منطقة UX' : 'UX REGION')
            : currentRegion === 'ui'
            ? (isArabic ? 'منطقة UI' : 'UI REGION')
            : (isArabic ? 'الساحة المركزية' : 'CENTRAL HUB')}
        </span>
      </div>

      {/* Hover prompt */}
      <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <MapPin className="w-3.5 h-3.5 text-white/80" />
      </div>
    </div>
  );
};
