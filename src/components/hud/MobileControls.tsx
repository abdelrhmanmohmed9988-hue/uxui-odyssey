import React, { useRef, useState, useEffect } from 'react';
import { ArrowUp, Hand, Video, Menu } from 'lucide-react';
import { audioManager } from '../../engine/AudioManager';
import { useSettingsStore } from '../../stores/useSettingsStore';

interface MobileControlsProps {
  onJoystickMove: (x: number, y: number) => void;
  onJoystickEnd: () => void;
  onJump: () => void;
  onInteract: () => void;
  onCameraToggle: () => void;
  onOpenMenu: () => void;
  interactionPrompt: string | null;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onJoystickMove,
  onJoystickEnd,
  onJump,
  onInteract,
  onCameraToggle,
  onOpenMenu,
  interactionPrompt,
}) => {
  const joystickBaseRef = useRef<HTMLDivElement>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [touchId, setTouchId] = useState<number | null>(null);

  const { language } = useSettingsStore();
  const isArabic = language === 'ar';

  const maxRadius = 45;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (touchId !== null || !joystickBaseRef.current) return;
    const touch = e.changedTouches[0];
    setTouchId(touch.identifier);
    updateKnob(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchId === null || !joystickBaseRef.current) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchId) {
        updateKnob(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
        break;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchId) {
        setTouchId(null);
        setKnobPos({ x: 0, y: 0 });
        onJoystickEnd();
        break;
      }
    }
  };

  const updateKnob = (clientX: number, clientY: number) => {
    if (!joystickBaseRef.current) return;
    const rect = joystickBaseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = clientX - centerX;
    const deltaY = clientY - centerY;
    const dist = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    if (dist === 0) {
      setKnobPos({ x: 0, y: 0 });
      onJoystickMove(0, 0);
      return;
    }

    const clampedDist = Math.min(dist, maxRadius);
    const normX = deltaX / dist;
    const normY = deltaY / dist;

    const posX = normX * clampedDist;
    const posY = normY * clampedDist;

    setKnobPos({ x: posX, y: posY });
    onJoystickMove(normX * (clampedDist / maxRadius), normY * (clampedDist / maxRadius));
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-30 select-none overflow-hidden">
      {/* Virtual Joystick (Bottom Left in LTR, Bottom Right in RTL) */}
      <div className="absolute bottom-6 left-6 rtl:left-auto rtl:right-6 pointer-events-auto">
        <div
          ref={joystickBaseRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className="relative w-32 h-32 rounded-full bg-slate-900/60 border-2 border-cyan-500/40 backdrop-blur-sm flex items-center justify-center shadow-lg"
        >
          {/* Inner Knob */}
          <div
            style={{
              transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
            }}
            className="w-14 h-14 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-500 border border-cyan-300 shadow-md"
          />
        </div>
      </div>

      {/* Action Buttons (Bottom Right in LTR, Bottom Left in RTL) */}
      <div className="absolute bottom-6 right-6 rtl:right-auto rtl:left-6 pointer-events-auto flex items-end gap-3">
        {/* Interact Button (Pulses if near node or gate) */}
        {interactionPrompt && (
          <button
            onClick={() => {
              audioManager.playUiClick();
              onInteract();
            }}
            className="px-4 h-16 min-w-16 rounded-full bg-theme-accent border-2 border-white/80 text-white flex flex-col items-center justify-center shadow-2xl animate-bounce active:scale-95 transition-transform"
          >
            <Hand className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-extrabold uppercase tracking-tight whitespace-nowrap px-1">
              {interactionPrompt.includes('الساحة') || interactionPrompt.includes('Return')
                ? (isArabic ? 'العودة للساحة' : 'Return Hub')
                : interactionPrompt.includes('UX')
                ? (isArabic ? 'دخول عالم UX' : 'Enter UX')
                : interactionPrompt.includes('UI')
                ? (isArabic ? 'دخول عالم UI' : 'Enter UI')
                : interactionPrompt.includes('الدرس') || interactionPrompt.includes('Lesson')
                ? (isArabic ? 'ابدأ الدرس' : 'Start Lesson')
                : (isArabic ? 'تفاعل' : 'USE')}
            </span>
          </button>
        )}

        {/* Jump Button */}
        <button
          onClick={() => {
            onJump();
          }}
          className="w-16 h-16 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 border-2 border-cyan-300 text-white flex flex-col items-center justify-center shadow-xl active:scale-95 transition-transform"
        >
          <ArrowUp className="w-7 h-7" />
          <span className="text-[10px] font-bold">JUMP</span>
        </button>
      </div>

      {/* Top Floating Buttons (Camera & Menu for mobile) */}
      <div className="absolute top-20 right-4 rtl:right-auto rtl:left-4 pointer-events-auto flex flex-col gap-2">
        <button
          onClick={() => {
            audioManager.playUiClick();
            onCameraToggle();
          }}
          className="p-3 rounded-full bg-slate-900/80 border border-cyan-500/40 text-cyan-300 shadow-md active:scale-95"
          title="Toggle Camera Mode"
        >
          <Video className="w-5 h-5" />
        </button>
        <button
          onClick={() => {
            audioManager.playUiClick();
            onOpenMenu();
          }}
          className="p-3 rounded-full bg-slate-900/80 border border-cyan-500/40 text-cyan-300 shadow-md active:scale-95"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

