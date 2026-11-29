import React, { useState } from 'react';
import { usePlayerStore } from '../../stores/usePlayerStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { getTranslation } from '../../i18n';
import { X, ZoomIn, ZoomOut, Navigation, Sparkles } from 'lucide-react';
import { audioManager } from '../../engine/AudioManager';

interface WorldMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFastTravel?: (pos: [number, number, number]) => void;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({ isOpen, onClose, onFastTravel }) => {
  const { position, rotation } = usePlayerStore();
  const { language } = useSettingsStore();
  const [zoom, setZoom] = useState(1.0);

  if (!isOpen) return null;

  const t = (key: string, params?: Record<string, string | number>) => getTranslation(language, key, params);

  // Map coordinate conversion: World coords [-100 to 100 X, -220 to 220 Z] -> SVG coords [0 to 600 width, 0 to 800 height]
  const mapWidth = 500;
  const mapHeight = 700;

  const worldToMapX = (wx: number) => {
    return ((wx + 100) / 200) * mapWidth;
  };

  const worldToMapY = (wz: number) => {
    // wz = -220 is North (Top: Y=50), wz = 220 is South (Bottom: Y=650)
    return ((wz + 220) / 440) * (mapHeight - 100) + 50;
  };

  const playerMapX = worldToMapX(position[0]);
  const playerMapY = worldToMapY(position[2]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-2xl p-6 rounded-2xl hud-panel hud-glow border border-sky-500/40 shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-700/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{t('nav.map')}</h3>
              <p className="text-xs text-slate-300">{language === 'ar' ? 'خريطة التنقل في العالم ثلاثي الأبعاد' : 'Connected 3D Open-World Navigation'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom((z) => Math.min(1.6, z + 0.2))}
              className="p-2 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-600"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.8, z - 0.2))}
              className="p-2 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-600"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                audioManager.playUiClick();
                onClose();
              }}
              className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Fast-Travel Quick Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-3 pb-1">
          <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5 mr-1">
            <Sparkles className="w-3.5 h-3.5" />
            {language === 'ar' ? 'السفر السريع:' : 'Fast Travel:'}
          </span>
          <button
            onClick={() => {
              audioManager.playUiClick();
              onFastTravel?.([0, 0, 8]);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-sky-900/60 border border-slate-700 hover:border-sky-500/60 text-xs font-semibold text-slate-200 hover:text-white transition-all shadow-sm active:scale-95"
          >
            🏛️ {language === 'ar' ? 'الساحة المركزية' : 'Central Hub'}
          </button>
          <button
            onClick={() => {
              audioManager.playUiClick();
              onFastTravel?.([0, 0, -72]);
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-600/50 hover:border-emerald-400 text-xs font-semibold text-emerald-200 hover:text-white transition-all shadow-sm active:scale-95"
          >
            🌿 {language === 'ar' ? 'عالم UX' : 'UX World'}
          </button>
          <button
            onClick={() => {
              audioManager.playUiClick();
              onFastTravel?.([0, 0, 72]);
            }}
            className="px-3 py-1.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-600/50 hover:border-cyan-400 text-xs font-semibold text-cyan-200 hover:text-white transition-all shadow-sm active:scale-95"
          >
            ⚡ {language === 'ar' ? 'عالم UI' : 'UI World'}
          </button>
          <button
            onClick={() => {
              audioManager.playUiClick();
              onFastTravel?.([120, 0, 0]);
            }}
            className="px-3 py-1.5 rounded-lg bg-purple-950/60 hover:bg-purple-900/80 border border-purple-600/50 hover:border-purple-400 text-xs font-semibold text-purple-200 hover:text-white transition-all shadow-sm active:scale-95"
          >
            🎓 {language === 'ar' ? 'قاعة المعالجة' : 'Remediation Hall'}
          </button>
        </div>

        {/* Map Viewport Canvas */}
        <div className="relative flex-1 overflow-auto rounded-xl bg-slate-950 border border-slate-800 my-4 flex items-center justify-center">
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
              transition: 'transform 0.15s ease-out',
            }}
            className="relative"
          >
            <svg width={mapWidth} height={mapHeight} className="border border-slate-800/80 rounded-lg bg-slate-900/50">
              {/* Region Background Zones */}
              {/* UX Natural City (Top) */}
              <rect
                x="20"
                y="30"
                width={mapWidth - 40}
                height={mapHeight * 0.42}
                rx="16"
                fill="#064e3b"
                fillOpacity="0.35"
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <text x={mapWidth / 2} y="60" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="bold">
                {language === 'ar' ? 'منطقة UX: المدينة الطبيعية' : 'UX REGION: THE NATURAL CITY'}
              </text>

              {/* Meandering River */}
              <path
                d={`M ${mapWidth * 0.65} 30 Q ${mapWidth * 0.55} 150 ${mapWidth * 0.7} 300`}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="8"
                strokeLinecap="round"
                opacity="0.8"
              />

              {/* UI Tech Metropolis (Bottom) */}
              <rect
                x="20"
                y={mapHeight * 0.54}
                width={mapWidth - 40}
                height={mapHeight * 0.42}
                rx="16"
                fill="#0b1329"
                fillOpacity="0.6"
                stroke="#06b6d4"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <text x={mapWidth / 2} y={mapHeight - 40} textAnchor="middle" fill="#00f0ff" fontSize="13" fontWeight="bold">
                {language === 'ar' ? 'منطقة UI: المدينة التكنولوجية النيونية' : 'UI REGION: THE NEON METROPOLIS'}
              </text>

              {/* Central Gate Plaza (Interactive Clickable Circle) */}
              <g
                onClick={() => {
                  audioManager.playUiClick();
                  onFastTravel?.([0, 0, 0]);
                }}
                className="cursor-pointer hover:opacity-85 transition-opacity"
              >
                <circle
                  cx={mapWidth / 2}
                  cy={mapHeight / 2}
                  r="45"
                  fill="#1e293b"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <text x={mapWidth / 2} y={mapHeight / 2 + 4} textAnchor="middle" fill="#93c5fd" fontSize="10" fontWeight="bold">
                  {language === 'ar' ? 'الساحة المركزية' : 'CENTRAL PLAZA'}
                </text>
              </g>

              {/* Highway connecting UX and UI */}
              <line
                x1={mapWidth / 2}
                y1={mapHeight * 0.25}
                x2={mapWidth / 2}
                y2={mapHeight * 0.75}
                stroke="#475569"
                strokeWidth="12"
              />

              {/* UX Portal Marker (Interactive) */}
              <g
                onClick={() => {
                  audioManager.playUiClick();
                  onFastTravel?.([-14, 0, 26]);
                }}
                className="cursor-pointer hover:opacity-85 transition-opacity"
              >
                <circle cx={worldToMapX(-14)} cy={worldToMapY(26)} r="14" fill="#065f46" stroke="#34d399" strokeWidth="2" />
                <circle cx={worldToMapX(-14)} cy={worldToMapY(26)} r="8" fill="#10b981" />
                <text x={worldToMapX(-14)} y={worldToMapY(26) - 18} textAnchor="middle" fill="#a7f3d0" fontSize="10" fontWeight="bold">
                  {language === 'ar' ? 'بوابة UX ⚡' : 'UX Portal ⚡'}
                </text>
              </g>

              {/* UI Portal Marker (Interactive) */}
              <g
                onClick={() => {
                  audioManager.playUiClick();
                  onFastTravel?.([14, 0, 26]);
                }}
                className="cursor-pointer hover:opacity-85 transition-opacity"
              >
                <circle cx={worldToMapX(14)} cy={worldToMapY(26)} r="14" fill="#083344" stroke="#22d3ee" strokeWidth="2" />
                <circle cx={worldToMapX(14)} cy={worldToMapY(26)} r="8" fill="#00f0ff" />
                <text x={worldToMapX(14)} y={worldToMapY(26) + 24} textAnchor="middle" fill="#a5f3fc" fontSize="10" fontWeight="bold">
                  {language === 'ar' ? 'بوابة UI ⚡' : 'UI Portal ⚡'}
                </text>
              </g>

              {/* Accessible Design Lab (Interactive) */}
              <g
                onClick={() => {
                  audioManager.playUiClick();
                  onFastTravel?.([0, 0, -125]);
                }}
                className="cursor-pointer hover:opacity-85 transition-opacity"
              >
                <rect x={worldToMapX(-10)} y={worldToMapY(-125)} width="20" height="16" fill="#3b82f6" rx="4" />
                <text x={worldToMapX(0)} y={worldToMapY(-125) - 8} textAnchor="middle" fill="#bfdbfe" fontSize="9">
                  {language === 'ar' ? 'مختبر التصميم' : 'Design Lab'}
                </text>
              </g>

              {/* Remediation Hall (Interactive) */}
              <g
                onClick={() => {
                  audioManager.playUiClick();
                  onFastTravel?.([120, 0, 0]);
                }}
                className="cursor-pointer hover:opacity-85 transition-opacity"
              >
                <circle cx={worldToMapX(100)} cy={worldToMapY(0)} r="14" fill="#581c87" stroke="#c084fc" strokeWidth="2" />
                <circle cx={worldToMapX(100)} cy={worldToMapY(0)} r="8" fill="#8b5cf6" />
                <text x={worldToMapX(100)} y={worldToMapY(0) + 24} textAnchor="middle" fill="#d8b4fe" fontSize="10" fontWeight="bold">
                  {language === 'ar' ? 'قاعة المراجعة 🎓' : 'Remediation Hall 🎓'}
                </text>
              </g>

              {/* Treasure Chest Markers */}
              <circle cx={worldToMapX(14)} cy={worldToMapY(10)} r="5" fill="#f59e0b" />
              <circle cx={worldToMapX(-42)} cy={worldToMapY(-115)} r="5" fill="#38bdf8" />
              <circle cx={worldToMapX(44)} cy={worldToMapY(-170)} r="6" fill="#d946ef" />
              <circle cx={worldToMapX(-48)} cy={worldToMapY(195)} r="6" fill="#d946ef" />

              {/* Player Position Marker & Rotation Arrow */}
              <g transform={`translate(${playerMapX}, ${playerMapY}) rotate(${(-rotation * 180) / Math.PI})`}>
                <circle r="9" fill="#00f0ff" stroke="#ffffff" strokeWidth="2.5" />
                <polygon points="0,-16 -6,-6 6,-6" fill="#ff007f" />
              </g>
            </svg>
          </div>
        </div>

        {/* Legend Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300 pt-2 border-t border-slate-800">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> {language === 'ar' ? 'منطقة UX' : 'UX Region'}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> {language === 'ar' ? 'منطقة UI' : 'UI Region'}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> {language === 'ar' ? 'قاعة المراجعة' : 'Remediation Hall'}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> {language === 'ar' ? 'صندوق الكنز' : 'Treasure Chest'}
            </span>
          </div>
          <div className="text-slate-400 font-mono">
            {language === 'ar' ? 'الإحداثيات:' : 'Pos:'} [{Math.round(position[0])}, {Math.round(position[2])}]
          </div>
        </div>
      </div>
    </div>
  );
};

