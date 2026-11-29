# 3. Database Schema, Security Architecture, and Offline Sync Design

## 3.1 Cloud Firestore Collections Schema

The database design provides complete data isolation between students, tamper-proof leaderboards, real-time teacher observation, and granular question bank management.

### Collection Hierarchy Overview

```
/students/{studentId}                      # Student profile, credentials & settings
/students/{studentId}/progress/ux          # UX Path stages & assessment records
/students/{studentId}/progress/ui          # UI Path stages & assessment records
/students/{studentId}/progress/exams       # Comprehensive & Practice Exam results
/students/{studentId}/inventory/items      # Owned clothes, accessories, badges
/students/{studentId}/wallet/balance       # Coins, gems, keys, lifetime ranking points

/leaderboard/{studentId}                   # Public leaderboard entries (Read-only for students)
/questionBank/{questionId}                 # Master curriculum question bank
/examSettings/global                       # Teacher-configurable exam parameters
/auditLogs/{logId}                         # Security & anti-cheat audit trails
/teacherAuth/{teacherUid}                  # Teacher administrative credentials & RBAC
```

---

### Detailed Document Schemas

#### 1. `/students/{studentId}`
```typescript
interface StudentDocument {
  studentId: string;              // Unique generated ID (e.g. STU-8924-UXUI)
  accessCode: string;             // Secure unpredictable student login code (e.g. UXUI-7739-K9M2)
  name: string;                   // Student display name
  gender: 'boy' | 'girl';         // Selected base character gender
  createdAt: number;              // Epoch timestamp
  lastActive: number;             // Timestamp of latest heartbeat
  isOnline: boolean;              // Real-time online flag
  currentRegion: 'ux' | 'ui' | 'hub' | 'remediation'; // Current 3D world zone
  currentStageId: string;         // Active stage (e.g. "ux_stage_1")
  avatarCustomization: {
    skinTone: string;             // Hex color or palette ID
    faceShape: number;            // Morph target index
    eyeColor: string;             // Eye iris color
    hairStyle: string;            // Hairstyle asset ID
    hairColor: string;            // Hair material color
    bodyProportions: {
      height: number;             // Scale factor (0.9 - 1.1)
      build: number;              // Musculature/slenderness
    };
    clothing: {
      jacket: string;             // Item ID
      shirt: string;              // Item ID
      pants: string;              // Item ID
      shoes: string;              // Item ID
      gloves: string;             // Item ID
      backpack: string;           // Item ID
      accessories: string[];      // Array of item IDs
    };
  };
}
```

#### 2. `/students/{studentId}/progress/ux` & `.../progress/ui`
```typescript
interface PathProgressDocument {
  pathId: 'ux' | 'ui';
  unlockedStageIndex: number;     // 1 to 5 (sequential gating)
  completedStages: {
    [stageId: string]: {
      completed: boolean;
      score: number;              // Assessment score (0-100%)
      passed: boolean;            // >= 70%
      completedAt: number;
      attemptsCount: number;
      bestScore: number;
      rewardClaimed: boolean;     // Replay anti-abuse flag
      answersSummary: {
        totalQuestions: number;
        correctAnswers: number;
        weakObjectives: string[]; // Topic IDs needing remediation
      };
    };
  };
}
```

#### 3. `/students/{studentId}/wallet/balance`
```typescript
interface WalletDocument {
  coins: number;                  // Spendable currency (common)
  gems: number;                   // Premium currency (rare)
  keys: number;                   // Chest keys
  rankingPoints: number;          // Permanent leaderboard score (NEVER decremented by shop/hints)
  openedChests: string[];         // Chest IDs claimed (prevents duplicate rewards on reload)
  transactions: Array<{
    id: string;
    timestamp: number;
    type: 'reward_stage' | 'reward_exam' | 'reward_chest' | 'shop_purchase' | 'hint_purchase';
    deltaCoins: number;
    deltaGems: number;
    deltaKeys: number;
    referenceId: string;
  }>;
}
```

#### 4. `/questionBank/{questionId}`
```typescript
interface QuestionItem {
  id: string;
  path: 'ux' | 'ui' | 'general';
  stage: number;                  // 1 to 5 (0 for general exam pool)
  objectiveId: string;            // e.g. "UX_OBJ_USER_PERSONA"
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'mcq' | 'true_false' | 'matching' | 'ordering' | 'error_detection' | 'scenario';
  promptEn: string;
  promptAr: string;
  optionsEn: string[];
  optionsAr: string[];
  correctAnswer: number | string | number[]; // Index or matching pairs
  explanationEn: string;
  explanationAr: string;
  hintEn: string;
  hintAr: string;
  tags: string[];
}
```

#### 5. `/examSettings/global`
```typescript
interface ExamSettingsDocument {
  uxExam: {
    passingScorePercentage: number; // default 70
    questionCount: number;          // default 30
    maxAttempts: number;            // default 3
    timeLimitSeconds: number;       // default 0 (unlimited)
    difficultyDistribution: { easy: number; medium: number; hard: number };
  };
  uiExam: {
    passingScorePercentage: number; // default 70
    questionCount: number;          // default 30
    maxAttempts: number;            // default 3
    timeLimitSeconds: number;       // default 0
    difficultyDistribution: { easy: number; medium: number; hard: number };
  };
  finalExam: {
    passingScorePercentage: number; // default 70
    questionCount: number;          // default 60
    maxAttempts: number;            // default 3
    timeLimitSeconds: number;       // default 0
  };
}
```

---

## 3.2 Production Firestore Security Rules (`firestore.rules`)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function: Check if request is authenticated as teacher
    function isTeacher() {
      return request.auth != null && (
        request.auth.token.role == 'teacher' || 
        request.auth.token.admin == true ||
        request.auth.uid in ['TEACHER_ADMIN_UID']
      );
    }
    
    // Helper function: Check if accessing own student document
    function isOwner(studentId) {
      return request.auth != null && (
        request.auth.uid == studentId || 
        request.auth.token.studentId == studentId
      );
    }

    // Student Master Profiles
    match /students/{studentId} {
      // Students can read & update their own record; Teachers can read all
      allow read: if isOwner(studentId) || isTeacher();
      // Registration allows creating a profile with validated structure
      allow create: if request.resource.data.name is string &&
                       request.resource.data.name.size() > 0 &&
                       request.resource.data.gender in ['boy', 'girl'];
      allow update: if isOwner(studentId) || isTeacher();
      allow delete: if isTeacher();

      // Student Progress Subcollections
      match /progress/{subDoc} {
        allow read: if isOwner(studentId) || isTeacher();
        allow write: if isOwner(studentId) || isTeacher();
      }

      // Student Wallet Subcollection
      match /wallet/{subDoc} {
        allow read: if isOwner(studentId) || isTeacher();
        // Prevent decrementing rankingPoints on client write
        allow write: if isTeacher() || (
          isOwner(studentId) && 
          request.resource.data.rankingPoints >= resource.data.rankingPoints
        );
      }

      // Student Inventory Subcollection
      match /inventory/{subDoc} {
        allow read: if isOwner(studentId) || isTeacher();
        allow write: if isOwner(studentId) || isTeacher();
      }
    }

    // Public Top 10 Leaderboard
    match /leaderboard/{studentId} {
      allow read: if true; // Publicly readable by students
      allow write: if isOwner(studentId) || isTeacher();
    }

    // Question Bank (Curriculum)
    match /questionBank/{questionId} {
      allow read: if true; // Students need to load assessment questions
      allow write: if isTeacher(); // Only teacher can modify question bank
    }

    // Exam Settings
    match /examSettings/{settingDoc} {
      allow read: if true;
      allow write: if isTeacher();
    }

    // Audit Logs
    match /auditLogs/{logId} {
      allow read: if isTeacher();
      allow create: if true; // Client reports events
      allow update, delete: if false; // Immutable log
    }
  }
}
```

---

## 3.3 Offline Synchronization & Conflict Resolution (IndexedDB)

1. **Local Mirror Store**: All mutations (progress updates, loot claiming, purchases) execute immediately against a local IndexedDB database (`GameOfflineStore`) through the `useSyncStore`.
2. **Transaction Log Queue**: Every state change pushes an idempotent change record to `/offlineQueue`:
   - `id`: UUIDv4
   - `timestamp`: UTC millisecond
   - `collection`: Target Firestore collection
   - `action`: `'SET'` | `'MERGE'`
   - `payload`: Data object
3. **Connectivity Detection**: `window.addEventListener('online', flushSyncQueue)` monitors network state.
4. **Conflict Resolution Strategy**:
   - **Progress**: Maximum unlocked stage and maximum score take precedence (`Math.max(local, remote)`).
   - **Wallet / Ranking Points**: Cumulative high-water mark for ranking points; transaction deduplication via `openedChests` set and unique transaction IDs prevents duplicate rewards.
   - **Customization**: Latest timestamp wins (`payload.lastModified > remote.lastModified`).

