import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
  Download,
  FileCheck2,
  Flame,
  GraduationCap,
  Headphones,
  Home,
  Menu,
  RefreshCw,
  RotateCcw,
  Target,
  Upload,
  X,
} from 'lucide-react';
import type {
  AppState,
  DailyMissionEntry,
  ErrorEntry,
  GrammarProgressEntry,
  ListeningProgressEntry,
  PageId,
  ReadingProgressEntry,
  UserConfig,
  VocabReviewEntry,
} from './types/learning';
import { TEST_QUESTIONS } from './data';
import {
  computeFullAnalytics,
  createInitialState,
  diffDaysIso,
  getEmptyDailyMission,
  getTodayIso,
  loadState,
  saveState,
} from './utils/learningEngine';
import { StudyTimerWidget } from './components/StudyTimerWidget';
import { TodayPage } from './pages/TodayPage';
import { FoundationLabPage } from './pages/FoundationLabPage';
import { DiagnosticPage } from './pages/DiagnosticPage';
import { RoadmapCalendarPage } from './pages/RoadmapCalendarPage';
import { VocabularySRSPage } from './pages/VocabularySRSPage';
import { GrammarPage } from './pages/GrammarPage';
import { ListeningReadingPage } from './pages/ListeningReadingPage';
import { PracticeMockPage } from './pages/PracticeMockPage';
import { ErrorAdaptivePage } from './pages/ErrorAdaptivePage';
import { AnalyticsDashboardPage } from './pages/AnalyticsDashboardPage';

interface NavContext {
  day?: number;
  itemId?: string;
  tab?: string;
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [page, setPage] = useState<PageId>('today');
  const [navCtx, setNavCtx] = useState<NavContext>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeDay, setActiveDay] = useState<number>(() => {
    const diff = diffDaysIso(loadState().config.startDate, getTodayIso()) + 1;
    return Math.min(90, Math.max(1, diff));
  });

  const importRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const analytics = useMemo(() => computeFullAnalytics(state), [state]);

  const handleNavigate = (targetPage: PageId, context?: NavContext) => {
    setPage(targetPage);
    setNavCtx(context || {});
    if (context?.day) {
      setActiveDay(context.day);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateConfig = (patch: Partial<UserConfig>) => {
    setState((prev) => ({ ...prev, config: { ...prev.config, ...patch } }));
  };

  const updateDailyMission = (day: number, patch: Partial<DailyMissionEntry>) => {
    setState((prev) => {
      const cur = prev.dailyMissions[day] || getEmptyDailyMission();
      return {
        ...prev,
        dailyMissions: { ...prev.dailyMissions, [day]: { ...cur, ...patch } },
      };
    });
  };

  const handleAddTimerMinutes = (day: number, mins: number) => {
    setState((prev) => {
      const cur = prev.dailyMissions[day] || getEmptyDailyMission();
      return {
        ...prev,
        dailyMissions: {
          ...prev.dailyMissions,
          [day]: { ...cur, actualMinutes: (cur.actualMinutes || 0) + mins },
        },
      };
    });
  };

  const updateVocabReview = (id: string, patch: Partial<VocabReviewEntry>) => {
    setState((prev) => {
      const cur = prev.vocabReviews[id] || {
        learnedFirstTime: false,
        srs: ['Chưa ôn', 'Chưa ôn', 'Chưa ôn', 'Chưa ôn', 'Chưa ôn'],
        notes: '',
      };
      return {
        ...prev,
        vocabReviews: { ...prev.vocabReviews, [id]: { ...cur, ...patch } },
      };
    });
  };

  const updateGrammar = (id: string, patch: Partial<GrammarProgressEntry>) => {
    setState((prev) => {
      const cur = prev.grammarProgress[id] || { status: 'Chưa học', answers: {}, scorePct: null };
      return {
        ...prev,
        grammarProgress: { ...prev.grammarProgress, [id]: { ...cur, ...patch } },
      };
    });
  };

  const updateListening = (id: string, patch: Partial<ListeningProgressEntry>) => {
    setState((prev) => {
      const cur = prev.listeningProgress[id] || {
        steps: [false, false, false, false],
        answers: {},
        scorePct: null,
        errorType: 'Không có lỗi',
        dictationNotes: '',
      };
      return {
        ...prev,
        listeningProgress: { ...prev.listeningProgress, [id]: { ...cur, ...patch } },
      };
    });
  };

  const updateReading = (id: string, patch: Partial<ReadingProgressEntry>) => {
    setState((prev) => {
      const cur = prev.readingProgress[id] || {
        status: 'Chưa làm',
        actualMinutes: null,
        answers: {},
        scorePct: null,
      };
      return {
        ...prev,
        readingProgress: { ...prev.readingProgress, [id]: { ...cur, ...patch } },
      };
    });
  };

  const addError = (err: Omit<ErrorEntry, 'id'>) => {
    setState((prev) => {
      const nextNum = prev.errors.length + 1;
      const newErr: ErrorEntry = { ...err, id: `ERR${String(nextNum).padStart(3, '0')}` };
      return { ...prev, errors: [newErr, ...prev.errors] };
    });
  };

  const updateError = (id: string, patch: Partial<ErrorEntry>) => {
    setState((prev) => ({
      ...prev,
      errors: prev.errors.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  };

  const deleteError = (id: string) => {
    setState((prev) => ({
      ...prev,
      errors: prev.errors.filter((e) => e.id !== id),
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `toeic-90-day-backup-${getTodayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && parsed.config) {
          setState({ ...createInitialState(), ...parsed });
          alert('Đã khôi phục dữ liệu học tập thành công!');
        }
      } catch {
        alert('File backup không đúng định dạng JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const navItems: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { id: 'today', label: `Học hôm nay (N${activeDay})`, icon: Home },
    { id: 'foundation', label: 'Nền tảng (44 IPA & Gốc)', icon: GraduationCap },
    { id: 'diagnostic', label: 'Đánh giá Đầu vào (40Q)', icon: Target, badge: `${analytics.diag.answered}/40` },
    { id: 'roadmap', label: 'Lộ trình & Lịch 90 Ngày', icon: Calendar },
    {
      id: 'vocab',
      label: 'Từ vựng & SRS (360)',
      icon: RefreshCw,
      badge: analytics.overdueSrsCount + analytics.dueTodaySrsCount > 0 ? `${analytics.overdueSrsCount + analytics.dueTodaySrsCount}` : undefined,
    },
    { id: 'grammar', label: 'Ngữ pháp (42 bài)', icon: Compass, badge: `${analytics.grammarCompleted}/42` },
    { id: 'listening_reading', label: 'Nghe (36) & Đọc (30)', icon: Headphones },
    { id: 'practice_mock', label: '140 QBK & Full Mock 200Q', icon: FileCheck2 },
    {
      id: 'errors_adaptive',
      label: 'Sổ Lỗi & Adaptive',
      icon: AlertTriangle,
      badge: analytics.activeAdaptiveCount > 0 ? `${analytics.activeAdaptiveCount}` : undefined,
    },
    { id: 'analytics', label: 'Dashboard, Streak & Nguồn', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Sticky Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-2 sm:px-5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-700 lg:hidden"
              aria-label="Mở thực đơn"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('today')}
              className="flex items-center gap-2 text-left"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-sm font-extrabold leading-none text-slate-900 sm:text-base">
                  TOEIC 90-Day OS
                </div>
                <div className="hidden text-[10px] font-semibold text-teal-700 sm:block">
                  Personal Learning System · {state.config.name}
                </div>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Study Focus Timer */}
            <StudyTimerWidget
              activeDay={activeDay}
              dayMinutesLogged={state.dailyMissions[activeDay]?.actualMinutes || 0}
              onAddMinutes={handleAddTimerMinutes}
            />

            {/* Streak & XP Pills */}
            <button
              type="button"
              onClick={() => handleNavigate('analytics')}
              className="hidden items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 sm:inline-flex"
            >
              <Flame className="h-4 w-4 text-amber-600" />
              <span>{analytics.currentStreak}d Streak</span>
              <span className="text-amber-300">|</span>
              <Award className="h-4 w-4 text-teal-700" />
              <span className="text-teal-900">
                {analytics.totalXp} XP ({analytics.level})
              </span>
            </button>

            {/* Export / Import Backup */}
            <div className="hidden items-center gap-1 md:flex">
              <button
                type="button"
                onClick={handleExportJson}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                title="Tải xuống file sao lưu tiến độ (.json)"
              >
                <Download className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => importRef.current?.click()}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                title="Khôi phục từ file sao lưu (.json)"
              >
                <Upload className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm('Đặt lại toàn bộ tiến độ về trạng thái sạch Ngày 0?')) {
                    setState(createInitialState());
                  }
                }}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                title="Đặt lại về Ngày 0"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <input ref={importRef} type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="mx-auto flex max-w-[1440px] gap-5 px-3 py-4 sm:px-5">
        {/* Sidebar Navigation (Desktop fixed + Mobile drawer) */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-0 left-0 z-40 w-64 bg-white p-4 shadow-2xl pt-16' : 'hidden'
          } lg:sticky lg:top-20 lg:block lg:w-64 lg:shrink-0 lg:self-start`}
        >
          <nav className="space-y-1 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-teal-300' : 'text-slate-500'}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        active
                          ? 'bg-white/20 text-white'
                          : item.id === 'errors_adaptive' && analytics.activeAdaptiveCount > 0
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Study Progress Card */}
          <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-3.5 text-xs shadow-sm">
            <div className="font-bold text-slate-800">Tiến độ tổng 90 ngày</div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-emerald-600 transition-all"
                style={{ width: `${Math.round((analytics.totalStudyDays / 90) * 100)}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-slate-600">
              <span>{analytics.totalStudyDays}/90 ngày đạt</span>
              <span>{(analytics.totalMinutes / 60).toFixed(1)}h / 225h</span>
            </div>
          </div>
        </aside>

        {/* Page Content Canvas */}
        <main className="min-w-0 flex-1 pb-10">
          {page === 'today' && (
            <TodayPage
              state={state}
              analytics={analytics}
              activeDay={activeDay}
              setActiveDay={setActiveDay}
              onUpdateConfig={updateConfig}
              onUpdateDailyMission={updateDailyMission}
              onNavigate={handleNavigate}
            />
          )}

          {page === 'foundation' && (
            <FoundationLabPage
              key={`fnd-${navCtx.tab || ''}`}
              accent={state.config.preferredAccent}
              rate={state.config.ttsRate}
              onChangeAccent={(a) => updateConfig({ preferredAccent: a })}
              initialTab={navCtx.tab}
            />
          )}

          {page === 'diagnostic' && (
            <DiagnosticPage
              state={state}
              analytics={analytics}
              onSelectAnswer={(qid, choice) =>
                setState((prev) => ({
                  ...prev,
                  diagnosticAnswers: { ...prev.diagnosticAnswers, [qid]: { choice } },
                }))
              }
              onResetDiagnostic={() => setState((prev) => ({ ...prev, diagnosticAnswers: {} }))}
              onChangeAccent={(a) => updateConfig({ preferredAccent: a })}
              onChangeRate={(r) => updateConfig({ ttsRate: r })}
              onLogError={addError}
              onNavigate={handleNavigate}
            />
          )}

          {page === 'roadmap' && (
            <RoadmapCalendarPage
              state={state}
              analytics={analytics}
              onJumpToDay={(d) => handleNavigate('today', { day: d })}
              onNavigate={handleNavigate}
            />
          )}

          {page === 'vocab' && (
            <VocabularySRSPage
              key={`voc-${navCtx.tab || ''}-${navCtx.day || ''}`}
              state={state}
              analytics={analytics}
              onUpdateVocab={updateVocabReview}
              onChangeAccent={(a) => updateConfig({ preferredAccent: a })}
              initialDay={navCtx.day}
              initialTab={navCtx.tab}
            />
          )}

          {page === 'grammar' && (
            <GrammarPage
              key={`grm-${navCtx.itemId || ''}-${navCtx.day || ''}`}
              state={state}
              onUpdateGrammar={updateGrammar}
              onLogError={addError}
              initialItemId={navCtx.itemId}
              initialDay={navCtx.day}
            />
          )}

          {page === 'listening_reading' && (
            <ListeningReadingPage
              key={`lr-${navCtx.tab || ''}-${navCtx.itemId || ''}`}
              state={state}
              onUpdateListening={updateListening}
              onUpdateReading={updateReading}
              onChangeAccent={(a) => updateConfig({ preferredAccent: a })}
              onChangeRate={(r) => updateConfig({ ttsRate: r })}
              initialTab={navCtx.tab}
              initialItemId={navCtx.itemId}
            />
          )}

          {page === 'practice_mock' && (
            <PracticeMockPage
              key={`pm-${navCtx.tab || ''}-${navCtx.itemId || ''}`}
              state={state}
              analytics={analytics}
              onAnswerQBank={(qid, choice) =>
                setState((prev) => ({
                  ...prev,
                  qbankAttempts: { ...prev.qbankAttempts, [qid]: { choice } },
                }))
              }
              onAnswerTest={(qid, choice) =>
                setState((prev) => ({
                  ...prev,
                  testAttempts: { ...prev.testAttempts, [qid]: { choice } },
                }))
              }
              onResetTest={(testId) => {
                const ids = new Set(TEST_QUESTIONS.filter((q) => q.testId === testId).map((q) => q.id));
                setState((prev) => {
                  const next = { ...prev.testAttempts };
                  ids.forEach((id) => delete next[id]);
                  return { ...prev, testAttempts: next };
                });
              }}
              onChangeAccent={(a) => updateConfig({ preferredAccent: a })}
              onChangeRate={(r) => updateConfig({ ttsRate: r })}
              onLogError={addError}
              onNavigate={handleNavigate}
              initialTab={navCtx.tab}
              initialItemId={navCtx.itemId}
            />
          )}

          {page === 'errors_adaptive' && (
            <ErrorAdaptivePage
              state={state}
              analytics={analytics}
              onAddError={addError}
              onUpdateError={updateError}
              onDeleteError={deleteError}
              onNavigate={handleNavigate}
            />
          )}

          {page === 'analytics' && (
            <AnalyticsDashboardPage
              state={state}
              analytics={analytics}
              onUpdateWeeklyNote={(week, note) =>
                setState((prev) => ({
                  ...prev,
                  weeklyNotes: { ...prev.weeklyNotes, [week]: note },
                }))
              }
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
