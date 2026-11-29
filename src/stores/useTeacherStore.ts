import { create } from 'zustand';
import { TeacherState, StudentTelemetry, ExamConfiguration } from '../types/teacher';

const DEFAULT_EXAM_CONFIG: ExamConfiguration = {
  uxExam: {
    passingScore: 70,
    questionCount: 30,
    maxAttempts: 3,
    timeLimitMinutes: 0,
  },
  uiExam: {
    passingScore: 70,
    questionCount: 30,
    maxAttempts: 3,
    timeLimitMinutes: 0,
  },
  finalExam: {
    passingScore: 70,
    questionCount: 60,
    maxAttempts: 3,
    timeLimitMinutes: 0,
  },
};

const MOCK_STUDENTS: StudentTelemetry[] = [
  {
    studentId: 'STU-UXUI-7821',
    name: 'Sami Al-Mansoor',
    accessCode: 'UXUI-7821-KM91',
    gender: 'boy',
    isOnline: true,
    lastActive: Date.now() - 30000,
    currentRegion: 'UX Region: Natural City',
    currentStage: 'Stage 3: User Journeys',
    uxProgress: 3,
    uiProgress: 1,
    totalScoreAverage: 88,
    lifetimePoints: 640,
    consecutiveFailures: 0,
    weakObjectives: [],
  },
  {
    studentId: 'STU-UXUI-8942',
    name: 'Nour Al-Sabah',
    accessCode: 'UXUI-8942-PX44',
    gender: 'girl',
    isOnline: true,
    lastActive: Date.now() - 15000,
    currentRegion: 'UI Region: Tech Metropolis',
    currentStage: 'Stage 4: Atomic Design',
    uxProgress: 5,
    uiProgress: 4,
    totalScoreAverage: 94,
    lifetimePoints: 1120,
    consecutiveFailures: 0,
    weakObjectives: [],
  },
  {
    studentId: 'STU-UXUI-3310',
    name: 'Kareem Fahmy',
    accessCode: 'UXUI-3310-LT82',
    gender: 'boy',
    isOnline: false,
    lastActive: Date.now() - 3600000,
    currentRegion: 'Remediation Hall',
    currentStage: 'Stage 2: Usability Heuristics',
    uxProgress: 1,
    uiProgress: 0,
    totalScoreAverage: 58,
    lifetimePoints: 210,
    consecutiveFailures: 2,
    weakObjectives: ['WCAG Contrast Ratios', 'Heuristic #5: Error Prevention'],
  },
  {
    studentId: 'STU-UXUI-9912',
    name: 'Lina Al-Zahrani',
    accessCode: 'UXUI-9912-QA19',
    gender: 'girl',
    isOnline: true,
    lastActive: Date.now() - 5000,
    currentRegion: 'Central Gate Plaza',
    currentStage: 'Stage 1: Design Foundations',
    uxProgress: 1,
    uiProgress: 0,
    totalScoreAverage: 75,
    lifetimePoints: 180,
    consecutiveFailures: 0,
    weakObjectives: [],
  },
];

export interface TeacherStore extends TeacherState {
  login: (user: string, pass: string) => boolean;
  logout: () => void;
  selectStudent: (studentId: string | null) => void;
  setFilter: (filter: TeacherState['activeFilter']) => void;
  setSearch: (query: string) => void;
  updateExamConfig: (config: Partial<ExamConfiguration>) => void;
  refreshStudents: () => void;
}

export const useTeacherStore = create<TeacherStore>((set) => ({
  isAuthenticated: false,
  teacherName: 'Prof. Rayan',
  students: MOCK_STUDENTS,
  selectedStudentId: null,
  examConfig: DEFAULT_EXAM_CONFIG,
  activeFilter: 'all',
  searchQuery: '',

  login: (user: string, pass: string) => {
    // Demo / Default admin credentials: admin / admin123
    if (user.trim().toLowerCase() === 'admin' && pass === 'admin123') {
      set({ isAuthenticated: true });
      return true;
    }
    return false;
  },

  logout: () => set({ isAuthenticated: false, selectedStudentId: null }),

  selectStudent: (studentId) => set({ selectedStudentId: studentId }),
  setFilter: (filter) => set({ activeFilter: filter }),
  setSearch: (query) => set({ searchQuery: query }),

  updateExamConfig: (newConfig) => {
    set((state) => ({
      examConfig: {
        ...state.examConfig,
        ...newConfig,
      },
    }));
  },

  refreshStudents: () => {
    // In live cloud mode, updates flow through Firestore listeners;
    // In offline mode, updates mock heartbeats
    set((state) => ({
      students: state.students.map((s) => ({
        ...s,
        lastActive: s.isOnline ? Date.now() : s.lastActive,
      })),
    }));
  },
}));

