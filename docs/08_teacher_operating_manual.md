# 8. Teacher Operating Manual and Administrative Guide

## 1. Overview
The Teacher Dashboard provides administrative control and pedagogical monitoring over the UX/UI educational game. It gives educators real-time insight into student progress, diagnostic test analytics, curriculum customization, and report exporting.

## 2. Authentication & Security
- Teachers log in via the dedicated Teacher Portal (`/#/teacher` or the Teacher button on the title screen).
- Authenticated via secure administrative credentials.
- All administrative requests pass through Firestore Security Rules verifying teacher role claims.

## 3. Real-Time Student Telemetry
- **Active Roster**: Real-time listing of students displaying online/offline status, current 3D world zone (UX Region, UI Region, Remediation Hall), active stage, and question index.
- **Heartbeat Indicator**: Green dot indicates student active in the last 60 seconds; amber indicates inactive.
- **Intervention Alerts**: Red flags appear next to students who fail an assessment or comprehensive exam more than twice, prompting teacher intervention.

## 4. Question Bank Management
- **Curriculum Inspection**: Browse questions filtered by Path (UX / UI), Stage (1–5), Objective ID, and Difficulty (Easy, Medium, Hard).
- **CRUD Controls**: Add new questions, modify prompts, adjust options in both Arabic and English, update correct answers, and refine pedagogical hints.
- Changes propagate instantly across all client sessions upon synchronization.

## 5. Exam Configuration
Teachers can customize:
- Passing score threshold (Default: 70%, adjustable from 50% to 90%).
- Maximum allowed retake attempts (Default: 3, or unlimited).
- Question count for comprehensive exams (UX: 30, UI: 30, Final: 60).
- Time limits per exam (Optional, default is untimed).

## 6. Analytics & Data Export
- **PDF Report Generation**: Download formatted PDF report cards for individual students or the entire class.
- **Excel Spreadsheet Export**: Export raw performance metrics (scores, completion timestamps, attempt counts, weak objectives) for gradebook integration.

