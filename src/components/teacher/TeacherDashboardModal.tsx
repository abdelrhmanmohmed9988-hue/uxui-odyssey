import React, { useState } from 'react';
import { useTeacherStore } from '../../stores/useTeacherStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { getTranslation } from '../../i18n';
import { QuestionBankManager } from '../../education/questions/questionBank';
import { 
  GraduationCap, 
  Users, 
  UserCheck, 
  AlertTriangle, 
  Download, 
  Plus, 
  Trash2, 
  X, 
  Lock, 
  Search, 
  FileSpreadsheet, 
  FileText 
} from 'lucide-react';
import { audioManager } from '../../engine/AudioManager';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

interface TeacherDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TeacherDashboardModal: React.FC<TeacherDashboardModalProps> = ({ isOpen, onClose }) => {
  const { 
    isAuthenticated, 
    login, 
    logout, 
    students, 
    examConfig, 
    updateExamConfig 
  } = useTeacherStore();
  const { language } = useSettingsStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'roster' | 'questions' | 'config'>('roster');
  const [searchQuery, setSearchQuery] = useState('');

  // Question Form State
  const [newPromptEn, setNewPromptEn] = useState('');
  const [newPromptAr, setNewPromptAr] = useState('');
  const [newPath, setNewPath] = useState<'ux' | 'ui'>('ux');
  const [newStage, setNewStage] = useState(1);
  const [newOption1, setNewOption1] = useState('');
  const [newOption2, setNewOption2] = useState('');

  if (!isOpen) return null;

  const t = (key: string, params?: Record<string, string | number>) => getTranslation(language, key, params);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const success = login(username, password);
    if (!success) {
      setLoginError('Invalid teacher credentials. Use demo: admin / admin123');
      return;
    }
    audioManager.playSuccess();
  };

  const handleExportPDF = () => {
    audioManager.playUiClick();
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('UX/UI Odyssey: Classroom Performance Report', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);

    const tableRows = students.map((s) => [
      s.name,
      s.accessCode,
      s.isOnline ? 'Online' : 'Offline',
      s.currentRegion,
      `UX: ${s.uxProgress}/5 | UI: ${s.uiProgress}/5`,
      `${s.totalScoreAverage}%`,
      s.lifetimePoints.toString(),
    ]);

    autoTable(doc, {
      head: [['Student Name', 'Access Code', 'Status', 'Zone', 'Progress', 'Avg Score', 'Points']],
      body: tableRows,
      startY: 38,
      theme: 'grid',
    });

    doc.save('UXUI_Classroom_Report.pdf');
  };

  const handleExportExcel = () => {
    audioManager.playUiClick();
    const data = students.map((s) => ({
      'Student Name': s.name,
      'Access Code': s.accessCode,
      Gender: s.gender,
      Status: s.isOnline ? 'Online' : 'Offline',
      Zone: s.currentRegion,
      'Active Stage': s.currentStage,
      'UX Progress (Stages)': s.uxProgress,
      'UI Progress (Stages)': s.uiProgress,
      'Average Score (%)': s.totalScoreAverage,
      'Lifetime Points': s.lifetimePoints,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
    XLSX.writeFile(workbook, 'UXUI_Student_Roster.xlsx');
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromptEn.trim() || !newOption1.trim() || !newOption2.trim()) return;

    QuestionBankManager.addQuestion({
      id: `custom_q_${Date.now()}`,
      path: newPath,
      stage: newStage,
      objectiveId: 'CUSTOM_TEACHER_OBJ',
      difficulty: 'medium',
      type: 'mcq',
      promptEn: newPromptEn,
      promptAr: newPromptAr || newPromptEn,
      optionsEn: [newOption1, newOption2, 'Incorrect distractor 1', 'Incorrect distractor 2'],
      optionsAr: [newOption1, newOption2, 'خيار خاطئ', 'خيار خاطئ ثانٍ'],
      correctAnswer: 0,
      explanationEn: 'Pedagogical explanation provided by teacher.',
      explanationAr: 'شرح تعليمي أضيف بواسطة المعلم.',
      hintEn: 'Review the stage lessons.',
      hintAr: 'راجع دروس المرحلة التعليمية.',
      tags: ['teacher-custom'],
    });

    setNewPromptEn('');
    setNewPromptAr('');
    setNewOption1('');
    setNewOption2('');
    audioManager.playCoin();
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.accessCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-4xl h-[90vh] rounded-2xl hud-panel hud-glow border border-purple-500/40 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-slate-900/70">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/40">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">{t('teacher.login_title')}</h2>
              <p className="text-xs text-purple-300">Classroom Telemetry & Administration</p>
            </div>
          </div>

          <button
            onClick={() => {
              audioManager.playUiClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        {!isAuthenticated ? (
          // Teacher Sign-in Form
          <div className="flex-1 flex items-center justify-center p-6">
            <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4 p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl">
              <div className="text-center mb-4">
                <Lock className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                <h3 className="text-base font-bold text-white">Teacher Verification</h3>
                <p className="text-xs text-slate-400 mt-1">Default Demo: admin / admin123</p>
              </div>

              {loginError && (
                <div className="p-2.5 text-xs font-semibold text-rose-300 bg-rose-950/60 border border-rose-500/50 rounded-lg text-center">
                  {loginError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{t('teacher.username')}</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{t('teacher.password')}</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg transition-transform hover:scale-[1.02]"
              >
                {t('teacher.login_btn')}
              </button>
            </form>
          </div>
        ) : (
          // Authenticated Dashboard
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Top Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-950/40 border-b border-slate-800 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-slate-400 block">{t('teacher.total_students')}</span>
                <span className="text-xl font-bold font-mono text-white mt-1 block">{students.length}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-slate-400 block">{t('teacher.online_students')}</span>
                <span className="text-xl font-bold font-mono text-emerald-400 mt-1 block">
                  {students.filter((s) => s.isOnline).length}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-slate-400 block">{t('teacher.avg_score')}</span>
                <span className="text-xl font-bold font-mono text-cyan-400 mt-1 block">82%</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                <span className="text-slate-400 block">{t('teacher.struggling_count')}</span>
                <span className="text-xl font-bold font-mono text-rose-400 mt-1 block">
                  {students.filter((s) => s.consecutiveFailures > 1).length}
                </span>
              </div>
            </div>

            {/* Sub-tab Navigation */}
            <div className="flex items-center justify-between px-6 py-2 border-b border-slate-800 bg-slate-900/50">
              <div className="flex items-center gap-2">
                {[
                  { id: 'roster', label: t('teacher.tab_students') },
                  { id: 'questions', label: t('teacher.tab_questions') },
                  { id: 'config', label: t('teacher.tab_config') },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      audioManager.playUiClick();
                      setActiveTab(tab.id as any);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      activeTab === tab.id
                        ? 'bg-purple-600 text-white shadow'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Export Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportPDF}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-300 border border-slate-700 text-xs font-bold shadow"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
                <button
                  onClick={handleExportExcel}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 text-xs font-bold shadow"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Excel</span>
                </button>
                <button
                  onClick={() => {
                    audioManager.playUiClick();
                    logout();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-semibold border border-slate-700"
                >
                  {language === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
                </button>
              </div>
            </div>

            {/* Sub-tab Content Area */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* TAB A: STUDENT ROSTER */}
              {activeTab === 'roster' && (
                <div className="space-y-4">
                  {/* Search Bar */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3 rtl:left-auto rtl:right-3 top-3" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t('teacher.search_placeholder')}
                      className="w-full pl-9 pr-4 rtl:pr-9 rtl:pl-4 py-2 text-xs rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500"
                    />
                  </div>

                  {/* Student Table */}
                  <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 shadow">
                    <table className="w-full text-left text-xs rtl:text-right">
                      <thead className="bg-slate-800/80 text-slate-300 font-bold border-b border-slate-700">
                        <tr>
                          <th className="p-3">{t('teacher.col_name')}</th>
                          <th className="p-3">{t('teacher.col_code')}</th>
                          <th className="p-3">{t('teacher.col_status')}</th>
                          <th className="p-3">{t('teacher.col_region')}</th>
                          <th className="p-3">{t('teacher.col_ux')}</th>
                          <th className="p-3">{t('teacher.col_ui')}</th>
                          <th className="p-3">{t('teacher.col_score')}</th>
                          <th className="p-3 text-right rtl:text-left">{t('teacher.col_points')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {filteredStudents.map((s) => (
                          <tr key={s.studentId} className="text-slate-300 hover:bg-slate-800/40">
                            <td className="p-3 font-bold text-white flex items-center gap-2">
                              <span>{s.name}</span>
                              {s.consecutiveFailures > 1 && (
                                <span title="Needs Remediation">
                                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                                </span>
                              )}
                            </td>
                            <td className="p-3 font-mono text-cyan-300">{s.accessCode}</td>
                            <td className="p-3">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  s.isOnline
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${s.isOnline ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                                {s.isOnline ? (language === 'ar' ? 'متصل' : 'Online') : (language === 'ar' ? 'غير متصل' : 'Offline')}
                              </span>
                            </td>
                            <td className="p-3 text-slate-400">{s.currentRegion}</td>
                            <td className="p-3 font-semibold text-emerald-400">{s.uxProgress}/5</td>
                            <td className="p-3 font-semibold text-cyan-400">{s.uiProgress}/5</td>
                            <td className="p-3 font-mono font-bold">{s.totalScoreAverage}%</td>
                            <td className="p-3 text-right rtl:text-left font-mono font-bold text-amber-400">
                              {s.lifetimePoints}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB B: QUESTION BANK EDITOR */}
              {activeTab === 'questions' && (
                <div className="space-y-6">
                  {/* Create New Question Form */}
                  <form onSubmit={handleAddQuestion} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Plus className="w-4 h-4" />
                      <span>Add New Educational Question to Bank</span>
                    </h4>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Learning Path</label>
                        <select
                          value={newPath}
                          onChange={(e) => setNewPath(e.target.value as any)}
                          className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-800 border border-slate-700 text-white"
                        >
                          <option value="ux">UX Path</option>
                          <option value="ui">UI Path</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Stage Number (1-5)</label>
                        <input
                          type="number"
                          min="1"
                          max="5"
                          value={newStage}
                          onChange={(e) => setNewStage(parseInt(e.target.value))}
                          className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-800 border border-slate-700 text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Question Prompt (English)</label>
                      <input
                        type="text"
                        value={newPromptEn}
                        onChange={(e) => setNewPromptEn(e.target.value)}
                        placeholder="e.g. What is the minimum WCAG contrast ratio for normal text?"
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-emerald-400 mb-1">Correct Answer Choice</label>
                        <input
                          type="text"
                          value={newOption1}
                          onChange={(e) => setNewOption1(e.target.value)}
                          placeholder="Correct Option"
                          className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-800 border border-emerald-500/50 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-rose-400 mb-1">Incorrect Distractor</label>
                        <input
                          type="text"
                          value={newOption2}
                          onChange={(e) => setNewOption2(e.target.value)}
                          placeholder="Incorrect Option"
                          className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-800 border border-rose-500/50 text-white"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow"
                    >
                      Insert Question into Bank
                    </button>
                  </form>

                  {/* Active Question Bank List */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold text-slate-300">Active Questions in Bank ({QuestionBankManager.getAllQuestions().length})</h5>
                    <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                      {QuestionBankManager.getAllQuestions().slice(0, 15).map((q) => (
                        <div key={q.id} className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 text-xs">
                          <div>
                            <span className="font-bold text-cyan-400">[{q.path.toUpperCase()} S{q.stage}]</span>{' '}
                            <span className="text-slate-200">{q.promptEn}</span>
                          </div>
                          <button
                            onClick={() => {
                              QuestionBankManager.deleteQuestion(q.id);
                              audioManager.playUiClick();
                            }}
                            className="p-1.5 text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB C: EXAM CONFIGURATION */}
              {activeTab === 'config' && (
                <div className="space-y-4 max-w-lg">
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold text-white border-b border-slate-800 pb-2">
                      Exam Parameters
                    </h4>

                    <div>
                      <div className="flex justify-between text-xs text-slate-300 mb-1">
                        <span>Passing Score Threshold</span>
                        <span className="font-mono font-bold text-cyan-400">{examConfig.uxExam.passingScore}%</span>
                      </div>
                      <input
                        type="range"
                        min="50"
                        max="90"
                        step="5"
                        value={examConfig.uxExam.passingScore}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          updateExamConfig({
                            uxExam: { ...examConfig.uxExam, passingScore: val },
                            uiExam: { ...examConfig.uiExam, passingScore: val },
                            finalExam: { ...examConfig.finalExam, passingScore: val },
                          });
                        }}
                        className="w-full accent-purple-400"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-slate-300 mb-1">
                        <span>Max Allowed Retake Attempts</span>
                        <span className="font-mono font-bold text-cyan-400">{examConfig.uxExam.maxAttempts}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        step="1"
                        value={examConfig.uxExam.maxAttempts}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          updateExamConfig({
                            uxExam: { ...examConfig.uxExam, maxAttempts: val },
                            uiExam: { ...examConfig.uiExam, maxAttempts: val },
                            finalExam: { ...examConfig.finalExam, maxAttempts: val },
                          });
                        }}
                        className="w-full accent-purple-400"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
