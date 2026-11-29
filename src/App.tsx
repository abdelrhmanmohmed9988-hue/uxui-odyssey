import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Engine } from './engine/Engine';
import { usePlayerStore } from './stores/usePlayerStore';
import { useEconomyStore } from './stores/useEconomyStore';
import { useSettingsStore } from './stores/useSettingsStore';
import { useEduStore } from './stores/useEduStore';
import { audioManager } from './engine/AudioManager';
import { StudentAuthModal } from './components/auth/StudentAuthModal';
import { HUD } from './components/hud/HUD';
import { WorldMapModal } from './components/map/WorldMapModal';
import { MainMenuModal } from './components/menu/MainMenuModal';
import { InstructionsModal } from './components/hud/InstructionsModal';
import { LessonModal } from './components/education/LessonModal';
import { AssessmentModal } from './components/education/AssessmentModal';
import { ComprehensiveExamModal } from './components/education/ComprehensiveExamModal';
import { RemediationModal } from './components/education/RemediationModal';
import { TeacherDashboardModal } from './components/teacher/TeacherDashboardModal';
import { StageMission, ExamResult } from './types/education';
import { UX_STAGES } from './education/curriculum/uxStages';
import { UI_STAGES } from './education/curriculum/uiStages';

export const App: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);

  const { isRegistered, gender, avatar, setPosition, setCurrentRegion, setInteractionPrompt } = usePlayerStore();
  const { openChest } = useEconomyStore();
  const { language, direction, colorTheme } = useSettingsStore();
  const { uxStagesProgress, uiStagesProgress } = useEduStore();
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  // Keep DOM data-theme attribute and 3D world theme in sync
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', colorTheme);
    engineRef.current?.applyTheme(colorTheme);
  }, [colorTheme]);

  // Modal States
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuInitialTab, setMenuInitialTab] = useState<'profile' | 'ux_path' | 'ui_path' | 'inventory' | 'shop' | 'leaderboard' | 'settings'>('ux_path');
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isTeacherOpen, setIsTeacherOpen] = useState(false);
  const [isInstructionsOpen, setIsInstructionsOpen] = useState(false);

  // Educational Modal States
  const [selectedLessonStage, setSelectedLessonStage] = useState<StageMission | null>(null);
  const [selectedAssessmentStage, setSelectedAssessmentStage] = useState<StageMission | null>(null);
  const [activeExamType, setActiveExamType] = useState<ExamResult['examType'] | null>(null);
  const [isRemediationOpen, setIsRemediationOpen] = useState(false);
  const [remediationWeakTopics, setRemediationWeakTopics] = useState<string[]>([]);

  // Initialize 3D Engine
  useEffect(() => {
    if (!containerRef.current || engineRef.current) return;

    const engine = new Engine(containerRef.current, gender, avatar, {
      onPositionUpdate: (pos, rot) => {
        setPosition(pos, rot);
      },
      onRegionChange: (region) => {
        setCurrentRegion(region);
      },
      onInteractionPrompt: (promptEn, promptAr) => {
        const text = direction === 'rtl' ? promptAr : promptEn;
        setInteractionPrompt(text);
      },
      onInteractiveTrigger: (type, id, data) => {
        if (type === 'chest') {
          openChest(id, data.rarity);
        } else if (type === 'remediation_station') {
          setIsRemediationOpen(true);
        } else if (type === 'stage_station') {
          if (data?.infoType === 'hub_directory') {
            setIsMapOpen(true);
            return;
          }
          const eduState = useEduStore.getState();
          const path = data?.path as 'ux' | 'ui' | undefined;
          const stageNumber = Number(data?.stageNumber || 1);
          if (path === 'ux' || path === 'ui') {
            const progressMap = path === 'ux' ? eduState.uxStagesProgress : eduState.uiStagesProgress;
            const progress = progressMap[stageNumber];
            if (!progress?.unlocked) {
              audioManager.playIncorrectAnswer();
              const msg = useSettingsStore.getState().language === 'ar'
                ? `🔒 المرحلة ${stageNumber} مقفلة! أكمل المرحلة السابقة بنسبة 70% على الأقل لفتح هذا الدرس.`
                : `🔒 Stage ${stageNumber} is locked! Complete the previous stage with 70%+ to unlock this lesson.`;
              setLockedNotice(msg);
              setTimeout(() => setLockedNotice(null), 3500);
              return;
            }
            const stagesList = path === 'ux' ? UX_STAGES : UI_STAGES;
            const stage = stagesList.find((s) => s.stageNumber === stageNumber) || stagesList[0];
            setSelectedLessonStage(stage);
          }
        }
      },
    });

    engineRef.current = engine;
    engine.applyTheme(useSettingsStore.getState().colorTheme);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [gender]);

  // Update appearance when avatar customizer changes
  useEffect(() => {
    if (engineRef.current && isRegistered) {
      engineRef.current.updateCharacterAppearance(gender, avatar);
    }
  }, [avatar, gender, isRegistered]);

  // Keep 3D Learning Station holographic displays in sync with real student progress
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.refreshLearningStations(uxStagesProgress, uiStagesProgress);
    }
  }, [uxStagesProgress, uiStagesProgress]);

  // Handle stage selection from menu
  const handleSelectStage = (stage: StageMission, action: 'lesson' | 'assessment') => {
    setIsMenuOpen(false);
    if (action === 'lesson') {
      setSelectedLessonStage(stage);
    } else {
      setSelectedAssessmentStage(stage);
    }
  };

  // Handle exam trigger
  const handleStartExam = (type: ExamResult['examType']) => {
    setIsMenuOpen(false);
    setActiveExamType(type);
  };

  // Handle opening remediation hall
  const handleOpenRemediation = (weakTopics: string[]) => {
    setRemediationWeakTopics(weakTopics);
    setIsRemediationOpen(true);
    if (engineRef.current) {
      // Teleport player near 3D Remediation Hall podium
      engineRef.current.teleportPlayer(new THREE.Vector3(120, 0, 5));
      setCurrentRegion('remediation');
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none" dir={direction}>
      {/* 3D WebGL Canvas Viewport */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      {/* Student Registration / Login Modal */}
      <StudentAuthModal />

      {/* Main In-Game Holographic HUD */}
      {isRegistered && (
        <HUD
          onOpenMenu={(tab) => {
            setMenuInitialTab(tab || 'ux_path');
            setIsMenuOpen(true);
          }}
          onOpenMap={() => setIsMapOpen(true)}
          onOpenTeacher={() => setIsTeacherOpen(true)}
          onOpenInstructions={() => setIsInstructionsOpen(true)}
          onCameraToggle={() => engineRef.current?.cameraController.toggleMode()}
          onJoystickMove={(x, y) => engineRef.current?.setVirtualJoystick(x, y)}
          onJoystickEnd={() => engineRef.current?.clearVirtualJoystick()}
          onJump={() => engineRef.current?.triggerJump()}
          onInteract={() => engineRef.current?.triggerInteraction()}
        />
      )}

      {/* Locked Stage Notification Banner */}
      {lockedNotice && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl hud-panel hud-glow border-2 border-theme-accent text-theme-main text-sm font-bold shadow-2xl">
          {lockedNotice}
        </div>
      )}

      {/* Interactive World Map Modal with Fast-Travel */}
      <WorldMapModal
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
        onFastTravel={(pos) => {
          if (engineRef.current) {
            const yaw = pos[2] < -50 ? Math.PI : 0;
            engineRef.current.teleportPlayer(new THREE.Vector3(pos[0], pos[1], pos[2]), yaw);
            const region = pos[2] < -50 ? 'ux' : pos[2] > 50 ? 'ui' : pos[0] > 90 ? 'remediation' : 'hub';
            engineRef.current.setRegion(region);
            setCurrentRegion(region);
            setIsMapOpen(false);
          }
        }}
      />

      {/* Comprehensive Main Menu Modal */}
      <MainMenuModal
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onSelectStage={handleSelectStage}
        onStartExam={handleStartExam}
        onOpenInstructions={() => {
          setIsMenuOpen(false);
          setIsInstructionsOpen(true);
        }}
        initialTab={menuInitialTab}
      />

      {/* Theme-Consistent Gameplay & Controls Instructions Modal */}
      <InstructionsModal
        isOpen={isInstructionsOpen}
        onClose={() => setIsInstructionsOpen(false)}
      />

      {/* Educational Lesson Modal */}
      <LessonModal
        stage={selectedLessonStage}
        isOpen={selectedLessonStage !== null}
        onClose={() => setSelectedLessonStage(null)}
        onStartAssessment={(stage) => {
          setSelectedLessonStage(null);
          setSelectedAssessmentStage(stage);
        }}
      />

      {/* 20-Question Stage Assessment Quiz Modal */}
      <AssessmentModal
        stage={selectedAssessmentStage}
        isOpen={selectedAssessmentStage !== null}
        onClose={() => setSelectedAssessmentStage(null)}
        onReviewLesson={(stage) => {
          setSelectedAssessmentStage(null);
          setSelectedLessonStage(stage);
        }}
      />

      {/* Comprehensive Examination Modal (UX 30Q, UI 30Q, Final 60Q) */}
      <ComprehensiveExamModal
        examType={activeExamType}
        isOpen={activeExamType !== null}
        onClose={() => setActiveExamType(null)}
        onOpenRemediation={handleOpenRemediation}
      />

      {/* 3D Virtual Teacher Remediation Hall Modal */}
      <RemediationModal
        isOpen={isRemediationOpen}
        onClose={() => setIsRemediationOpen(false)}
        weakTopics={remediationWeakTopics}
        onRetakeExam={() => {
          setIsRemediationOpen(false);
          setActiveExamType('ux_comprehensive');
        }}
      />

      {/* Teacher Command Dashboard Modal */}
      <TeacherDashboardModal
        isOpen={isTeacherOpen}
        onClose={() => setIsTeacherOpen(false)}
      />
    </div>
  );
};
