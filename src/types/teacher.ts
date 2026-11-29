export interface StudentTelemetry {
  studentId: string;
  name: string;
  accessCode: string;
  gender: 'boy' | 'girl';
  isOnline: boolean;
  lastActive: number;
  currentRegion: string;
  currentStage: string;
  uxProgress: number; // 0 - 5 stages
  uiProgress: number; // 0 - 5 stages
  totalScoreAverage: number;
  lifetimePoints: number;
  consecutiveFailures: number;
  weakObjectives: string[];
}

export interface ExamConfiguration {
  uxExam: {
    passingScore: number;
    questionCount: number;
    maxAttempts: number;
    timeLimitMinutes: number;
  };
  uiExam: {
    passingScore: number;
    questionCount: number;
    maxAttempts: number;
    timeLimitMinutes: number;
  };
  finalExam: {
    passingScore: number;
    questionCount: number;
    maxAttempts: number;
    timeLimitMinutes: number;
  };
}

export interface TeacherState {
  isAuthenticated: boolean;
  teacherName: string;
  students: StudentTelemetry[];
  selectedStudentId: string | null;
  examConfig: ExamConfiguration;
  activeFilter: 'all' | 'online' | 'struggling' | 'completed';
  searchQuery: string;
}

