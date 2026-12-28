import {
  CURRICULUM_DATA,
  DIAGNOSTIC_QS,
  GRAMMAR_LESSONS,
  LISTENING_LESSONS,
  QBANK_QS,
  READING_LESSONS,
  TESTS_META,
  TEST_QUESTIONS,
  VOCAB_ITEMS,
} from '../data';
import type {
  AppState,
  DailyMissionEntry,
  ErrorCategory,
  MasteryStatus,
  PartName,
  SrsResult,
  TaskStatus,
  VocabReviewEntry,
} from '../types/learning';

export const STORAGE_KEY = 'toeic90_os_state_v1';

export const ERROR_CATEGORIES: ErrorCategory[] = [
  'Thiếu từ vựng',
  'Sai từ loại',
  'Sai ngữ pháp',
  'Không hiểu ngữ cảnh',
  'Không nhận ra âm',
  'Không hiểu Paraphrasing',
  'Đọc không tìm được thông tin',
  'Thiếu thời gian',
  'Suy đoán sai',
];

export const PARTS_LIST: PartName[] = [
  'Foundation',
  'Part 1',
  'Part 2',
  'Part 3',
  'Part 4',
  'Part 5',
  'Part 6',
  'Part 7',
];

export function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysIso(isoDate: string, daysToAdd: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + daysToAdd);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = toIso.split('-').map(Number);
  const a = new Date(y1, (m1 || 1) - 1, d1 || 1);
  const b = new Date(y2, (m2 || 1) - 1, d2 || 1);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function getEmptyDailyMission(): DailyMissionEntry {
  const tasks: [TaskStatus, TaskStatus, TaskStatus, TaskStatus, TaskStatus, TaskStatus, TaskStatus] = [
    'Chưa bắt đầu',
    'Chưa bắt đầu',
    'Chưa bắt đầu',
    'Chưa bắt đầu',
    'Chưa bắt đầu',
    'Chưa bắt đầu',
    'Chưa bắt đầu',
  ];
  return { actualMinutes: 0, plannedRest: false, isMakeup: false, tasks, notes: '' };
}

export function createInitialState(): AppState {
  const pd = CURRICULUM_DATA.profileDefault;
  return {
    config: {
      name: pd.name || 'tzan',
      startDate: pd.startDate || getTodayIso(),
      targetTotal: pd.targetTotal || 700,
      targetListening: pd.targetListening || 360,
      targetReading: pd.targetReading || 340,
      dailyTargetMinutes: 150,
      streakThresholdMinutes: pd.streakThresholdMinutes || 120,
      preferredAccent: 'US',
      ttsRate: 0.95,
    },
    dailyMissions: {},
    diagnosticAnswers: {},
    vocabReviews: {},
    grammarProgress: {},
    listeningProgress: {},
    readingProgress: {},
    qbankAttempts: {},
    testAttempts: {},
    testCompletedTimes: {},
    errors: [],
    weeklyNotes: {},
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const init = createInitialState();
    return {
      ...init,
      ...parsed,
      config: { ...init.config, ...(parsed.config || {}) },
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(st: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
  } catch {
    // ignore storage quota errors
  }
}

// ---------- VOCABULARY & SPACED REPETITION ENGINE (Sections 19 & 26) ----------
export interface ComputedVocabItem {
  id: string;
  day: number;
  word: string;
  learnDate: string;
  dueDates: [string, string, string, string, string]; // D+1, D+3, D+7, D+14, D+30 (preserved even Day 91-120!)
  entry: VocabReviewEntry;
  lastResult: SrsResult;
  failCount: number;
  nextReviewIso: string | 'Hoàn tất chu kỳ';
  dueStatus: 'Chưa tới ngày học' | 'Hoàn tất chu kỳ' | 'Cần học lại ngay' | 'Quá hạn' | 'Ôn hôm nay' | 'Đúng hạn';
  mastery: MasteryStatus;
}

const SRS_OFFSETS = [1, 3, 7, 14, 30] as const;

export function computeVocabMatrix(state: AppState, todayIso: string): ComputedVocabItem[] {
  return VOCAB_ITEMS.map((v) => {
    const learnDate = addDaysIso(state.config.startDate, v.day - 1);
    const dueDates: [string, string, string, string, string] = [
      addDaysIso(learnDate, SRS_OFFSETS[0]),
      addDaysIso(learnDate, SRS_OFFSETS[1]),
      addDaysIso(learnDate, SRS_OFFSETS[2]),
      addDaysIso(learnDate, SRS_OFFSETS[3]),
      addDaysIso(learnDate, SRS_OFFSETS[4]),
    ];
    const entry: VocabReviewEntry = state.vocabReviews[v.id] || {
      learnedFirstTime: false,
      srs: ['Chưa ôn', 'Chưa ôn', 'Chưa ôn', 'Chưa ôn', 'Chưa ôn'],
      notes: '',
    };

    const s = entry.srs;
    let lastResult: SrsResult = 'Chưa ôn';
    for (let i = 4; i >= 0; i--) {
      if (s[i] !== 'Chưa ôn') {
        lastResult = s[i];
        break;
      }
    }
    const failCount = s.filter((x) => x === 'Không nhớ').length;

    let nextReviewIso: string | 'Hoàn tất chu kỳ' = 'Hoàn tất chu kỳ';
    if (lastResult === 'Không nhớ') {
      nextReviewIso = entry.lastReviewedIso ? addDaysIso(entry.lastReviewedIso, 1) : addDaysIso(todayIso, 1);
    } else {
      const firstPendingIdx = s.findIndex((x) => x === 'Chưa ôn');
      nextReviewIso = firstPendingIdx >= 0 ? dueDates[firstPendingIdx] : 'Hoàn tất chu kỳ';
    }

    let dueStatus: ComputedVocabItem['dueStatus'] = 'Đúng hạn';
    if (learnDate > todayIso && !entry.learnedFirstTime) {
      dueStatus = 'Chưa tới ngày học';
    } else if (nextReviewIso === 'Hoàn tất chu kỳ') {
      dueStatus = 'Hoàn tất chu kỳ';
    } else if (lastResult === 'Không nhớ') {
      dueStatus = 'Cần học lại ngay';
    } else if (nextReviewIso < todayIso) {
      dueStatus = 'Quá hạn';
    } else if (nextReviewIso === todayIso) {
      dueStatus = 'Ôn hôm nay';
    }

    // Strict Mastery rule (Section 26): NEVER auto-promote to Mastered just from viewing!
    let mastery: MasteryStatus = 'Learning';
    if (!entry.learnedFirstTime && lastResult === 'Chưa ôn') {
      mastery = 'New';
    } else if (lastResult === 'Không nhớ') {
      mastery = 'Relearning';
    } else if (s[3] === 'Nhớ ngay' && s[4] === 'Nhớ ngay' && failCount <= 1) {
      mastery = 'Mastered';
    } else if (
      [s[1], s[2], s[3], s[4]].some((r) => r === 'Nhớ ngay' || r === 'Nhớ sau gợi ý')
    ) {
      mastery = 'Reviewing';
    }

    return {
      id: v.id,
      day: v.day,
      word: v.word,
      learnDate,
      dueDates,
      entry,
      lastResult,
      failCount,
      nextReviewIso,
      dueStatus,
      mastery,
    };
  });
}

// ---------- DIAGNOSTIC, CHECKPOINTS, QBANK & SKILL ANALYTICS ----------
export function computeDiagnosticStats(state: AppState) {
  const skills = ['Listening', 'Vocabulary', 'Grammar', 'Reading'] as const;
  let answered = 0;
  let correct = 0;
  const bySkill: Record<string, { total: number; answered: number; correct: number; pct: number }> = {};

  skills.forEach((sk) => {
    const sub = DIAGNOSTIC_QS.filter((q) => q.skill === sk);
    const ans = sub.filter((q) => state.diagnosticAnswers[q.id]?.choice);
    const cor = ans.filter((q) => state.diagnosticAnswers[q.id]?.choice === q.answer);
    answered += ans.length;
    correct += cor.length;
    bySkill[sk] = {
      total: sub.length,
      answered: ans.length,
      correct: cor.length,
      pct: sub.length > 0 ? cor.length / sub.length : 0,
    };
  });

  const totalPct = DIAGNOSTIC_QS.length > 0 ? correct / DIAGNOSTIC_QS.length : 0;
  let levelLabel = 'Chưa hoàn thành đủ bài (cần ≥20 câu)';
  let warningSeverity: 'neutral' | 'red' | 'yellow' | 'blue' | 'green' = 'neutral';
  let warningText = 'Hãy hoàn thành bài Đánh giá Đầu vào (40 câu) tại Ngày 0/1 để nhận phân tích trung thực.';

  if (answered >= 20) {
    if (totalPct < 0.3) {
      levelLabel = 'Pre-A1 / Mất gốc hoàn toàn (A0)';
      warningSeverity = 'red';
      warningText =
        'CẢNH BÁO ĐỎ: Đầu vào mất gốc hoàn toàn (<30%). Theo Cambridge GLH cần 350–400h lên B1; 225h phù hợp mục tiêu 450–550, nên dự phòng thêm 45–60 ngày cho 700+.';
    } else if (totalPct < 0.55) {
      levelLabel = 'Sơ cấp yếu (A1)';
      warningSeverity = 'yellow';
      warningText =
        'CẢNH BÁO VÀNG: Nền tảng A1 (30–54%). Cần bám chặt Giai đoạn 1–2, không học mẹo sớm; 700+ chỉ khả thi nếu giữ kỷ luật cao + tăng nghe thụ động.';
    } else if (totalPct < 0.75) {
      levelLabel = 'Cơ bản / False Beginner (A2)';
      warningSeverity = 'blue';
      warningText =
        'KHẢ THI CÓ ĐIỀU KIỆN: Đầu vào A2 (55–74%). Duy trì kỷ luật 90 ngày + sửa sạch lỗi sai có cơ sở chạm vùng 650–750+.';
    } else {
      levelLabel = 'Trung cấp sơ kỳ (B1-)';
      warningSeverity = 'green';
      warningText = 'KHẢ THI TỐT: Nền tảng B1- (≥75%). Đi chắc phần nền tảng và bứt tốc Giai đoạn 3–5 để chinh phục 700–800+.';
    }
  }

  let weakestSkill = 'Chưa đủ dữ liệu';
  if (answered >= 10) {
    const sorted = [...skills].sort((a, b) => bySkill[a].pct - bySkill[b].pct);
    weakestSkill = `${sorted[0]} (${Math.round(bySkill[sorted[0]].pct * 100)}%)`;
  }

  return {
    total: DIAGNOSTIC_QS.length,
    answered,
    correct,
    totalPct,
    levelLabel,
    warningSeverity,
    warningText,
    bySkill,
    weakestSkill,
  };
}

export interface TestResultSummary {
  id: string;
  day: number;
  name: string;
  totalQuestions: number;
  timeLimitMins: number;
  targetPct: number;
  answered: number;
  correctTotal: number;
  listeningTotal: number;
  listeningCorrect: number;
  listeningPct: number;
  readingTotal: number;
  readingCorrect: number;
  readingPct: number;
  totalPct: number;
  status: 'Chưa làm' | 'Đạt' | 'Chưa đạt — Cần củng cố';
  balanceNote: string;
}

export function computeAllTestsSummary(state: AppState): TestResultSummary[] {
  const diag = computeDiagnosticStats(state);
  return TESTS_META.map((tm) => {
    if (tm.id === 'TEST_D01') {
      const answered = diag.answered;
      const lPct = diag.bySkill.Listening.pct;
      const rTotal = 30;
      const rCorrect = diag.bySkill.Vocabulary.correct + diag.bySkill.Grammar.correct + diag.bySkill.Reading.correct;
      const rPct = rCorrect / rTotal;
      const totPct = diag.totalPct;
      const status: TestResultSummary['status'] =
        answered < tm.totalQuestions * 0.5
          ? 'Chưa làm'
          : lPct >= tm.targetPct - 0.05 && rPct >= tm.targetPct - 0.05 && totPct >= tm.targetPct
          ? 'Đạt'
          : 'Chưa đạt — Cần củng cố';
      return {
        id: tm.id,
        day: tm.day,
        name: tm.name,
        totalQuestions: tm.totalQuestions,
        timeLimitMins: tm.timeLimitMins,
        targetPct: tm.targetPct,
        answered,
        correctTotal: diag.correct,
        listeningTotal: 10,
        listeningCorrect: diag.bySkill.Listening.correct,
        listeningPct: lPct,
        readingTotal: 30,
        readingCorrect: rCorrect,
        readingPct: rPct,
        totalPct: totPct,
        status,
        balanceNote:
          answered === 0
            ? '—'
            : Math.abs(lPct - rPct) >= 0.15
            ? `Lệch mạnh (${lPct >= rPct ? '+' : ''}${Math.round((lPct - rPct) * 100)}%)`
            : 'Cân bằng',
      };
    }

    const qs = TEST_QUESTIONS.filter((q) => q.testId === tm.id);
    const ans = qs.filter((q) => state.testAttempts[q.id]?.choice);
    const lQs = qs.filter((q) => q.skill === 'Listening');
    const rQs = qs.filter((q) => q.skill === 'Reading');
    const lCor = lQs.filter((q) => state.testAttempts[q.id]?.choice === q.answer).length;
    const rCor = rQs.filter((q) => state.testAttempts[q.id]?.choice === q.answer).length;
    const totCor = lCor + rCor;
    const lPct = lQs.length > 0 ? lCor / lQs.length : 0;
    const rPct = rQs.length > 0 ? rCor / rQs.length : 0;
    const totPct = qs.length > 0 ? totCor / qs.length : 0;
    const status: TestResultSummary['status'] =
      ans.length < tm.totalQuestions * 0.5
        ? 'Chưa làm'
        : lPct >= tm.targetPct - 0.05 && rPct >= tm.targetPct - 0.05 && totPct >= tm.targetPct
        ? 'Đạt'
        : 'Chưa đạt — Cần củng cố';

    return {
      id: tm.id,
      day: tm.day,
      name: tm.name,
      totalQuestions: tm.totalQuestions,
      timeLimitMins: tm.timeLimitMins,
      targetPct: tm.targetPct,
      answered: ans.length,
      correctTotal: totCor,
      listeningTotal: lQs.length,
      listeningCorrect: lCor,
      listeningPct: lPct,
      readingTotal: rQs.length,
      readingCorrect: rCor,
      readingPct: rPct,
      totalPct: totPct,
      status,
      balanceNote:
        ans.length === 0
          ? '—'
          : Math.abs(lPct - rPct) >= 0.15
          ? `Lệch mạnh (${lPct >= rPct ? '+' : ''}${Math.round((lPct - rPct) * 100)}%)`
          : 'Cân bằng',
    };
  });
}

// ---------- FULL 90-DAY STREAK, GAMIFICATION & DASHBOARD AGGREGATOR ----------
export interface ComputedDayStatus {
  day: number;
  dateIso: string;
  phase: string;
  topic: string;
  plannedMinutes: number;
  actualMinutes: number;
  completedTasks: number;
  plannedRest: boolean;
  isMakeup: boolean;
  status:
    | 'Chưa tới ngày'
    | 'Ngày nghỉ'
    | 'Học bù (không tính Streak)'
    | 'Đạt Streak'
    | 'Hoàn thành một phần'
    | 'Đang chờ hôm nay'
    | 'Bỏ lỡ';
  calendarStatus: string;
  colorCode: 'HT' | 'MP' | 'BL' | 'QH' | 'NG' | '..';
  runningStreak: number;
  xpDay: number;
  listeningAvg: number;
  readingAvg: number;
  grammarAvg: number;
  vocabLearnedCount: number;
  vocabRememberedCount: number;
  errorsCount: number;
}

export function computeFullAnalytics(state: AppState) {
  const todayIso = getTodayIso();
  const vocabMatrix = computeVocabMatrix(state, todayIso);
  const diag = computeDiagnosticStats(state);
  const testsSummary = computeAllTestsSummary(state);

  const overdueSrsCount = vocabMatrix.filter((v) => v.dueStatus === 'Quá hạn').length;
  const dueTodaySrsCount = vocabMatrix.filter((v) => v.dueStatus === 'Ôn hôm nay').length;
  const relearningCount = vocabMatrix.filter((v) => v.mastery === 'Relearning').length;
  const masteredCount = vocabMatrix.filter((v) => v.mastery === 'Mastered').length;
  const learnedVocabCount = vocabMatrix.filter((v) => v.mastery !== 'New').length;

  // D+7 & D+30 retention
  const reviewedAny = vocabMatrix.filter((v) => v.lastResult !== 'Chưa ôn');
  const rememberedTotal = vocabMatrix.filter((v) => v.lastResult === 'Nhớ ngay' || v.lastResult === 'Nhớ sau gợi ý');
  const retentionTotal = reviewedAny.length > 0 ? rememberedTotal.length / reviewedAny.length : 0;

  const d7Done = vocabMatrix.filter((v) => v.entry.srs[2] !== 'Chưa ôn');
  const d7Ok = d7Done.filter((v) => v.entry.srs[2] === 'Nhớ ngay' || v.entry.srs[2] === 'Nhớ sau gợi ý');
  const retentionD7 = d7Done.length > 0 ? d7Ok.length / d7Done.length : 0;

  const d30Done = vocabMatrix.filter((v) => v.entry.srs[4] !== 'Chưa ôn');
  const d30Ok = d30Done.filter((v) => v.entry.srs[4] === 'Nhớ ngay' || v.entry.srs[4] === 'Nhớ sau gợi ý');
  const retentionD30 = d30Done.length > 0 ? d30Ok.length / d30Done.length : 0;

  // Grammar, Listening, Reading lesson stats
  const grammarCompleted = GRAMMAR_LESSONS.filter((g) => state.grammarProgress[g.id]?.status === 'Hoàn thành').length;
  const grammarScored = GRAMMAR_LESSONS.map((g) => state.grammarProgress[g.id]?.scorePct).filter(
    (s): s is number => typeof s === 'number' && s >= 0
  );
  const grammarAvg = grammarScored.length > 0 ? grammarScored.reduce((a, b) => a + b, 0) / grammarScored.length : 0;

  const listeningCompleted4 = LISTENING_LESSONS.filter((l) => {
    const p = state.listeningProgress[l.id];
    return p && p.steps.every(Boolean);
  }).length;
  const listeningScored = LISTENING_LESSONS.map((l) => state.listeningProgress[l.id]?.scorePct).filter(
    (s): s is number => typeof s === 'number' && s >= 0
  );
  const listeningLessonAvg =
    listeningScored.length > 0 ? listeningScored.reduce((a, b) => a + b, 0) / listeningScored.length : 0;
  const listeningSoundErrors = LISTENING_LESSONS.filter(
    (l) => state.listeningProgress[l.id]?.errorType === 'Không nhận ra âm'
  ).length;

  const readingCompleted = READING_LESSONS.filter((r) => state.readingProgress[r.id]?.status === 'Hoàn thành').length;
  const readingScored = READING_LESSONS.map((r) => state.readingProgress[r.id]?.scorePct).filter(
    (s): s is number => typeof s === 'number' && s >= 0
  );
  const readingLessonAvg =
    readingScored.length > 0 ? readingScored.reduce((a, b) => a + b, 0) / readingScored.length : 0;

  // Aggregated 7-Part Analytics (QBank + KIEM_TRA attempts)
  const partNames = ['Part 1', 'Part 2', 'Part 3', 'Part 4', 'Part 5', 'Part 6', 'Part 7'] as const;
  const partStats = partNames.map((part) => {
    const qb = QBANK_QS.filter((q) => q.part === part);
    const kt = TEST_QUESTIONS.filter((q) => q.part === part);
    let attempted = 0;
    let correct = 0;
    let secSum = 0;
    let secCount = 0;

    qb.forEach((q) => {
      const att = state.qbankAttempts[q.id];
      if (att?.choice) {
        attempted++;
        if (att.choice === q.answer) correct++;
        if (att.actualSec && att.actualSec > 0) {
          secSum += att.actualSec;
          secCount++;
        }
      }
    });
    kt.forEach((q) => {
      const att = state.testAttempts[q.id];
      if (att?.choice) {
        attempted++;
        if (att.choice === q.answer) correct++;
        if (att.actualSec && att.actualSec > 0) {
          secSum += att.actualSec;
          secCount++;
        }
      }
    });

    return {
      part,
      attempted,
      correct,
      accuracy: attempted > 0 ? correct / attempted : 0,
      avgSec: secCount > 0 ? secSum / secCount : 0,
    };
  });

  // Combined Listening & Reading Skill Averages
  const ktL = testsSummary.filter((t) => t.id !== 'MOCK_D90' && t.answered > 0).map((t) => t.listeningPct);
  const ktR = testsSummary.filter((t) => t.id !== 'MOCK_D90' && t.answered > 0).map((t) => t.readingPct);
  const allL = [...ktL, ...(listeningScored.length > 0 ? [listeningLessonAvg] : [])];
  const allR = [...ktR, ...(readingScored.length > 0 ? [readingLessonAvg] : [])];
  const combinedListeningPct = allL.length > 0 ? allL.reduce((a, b) => a + b, 0) / allL.length : 0;
  const combinedReadingPct = allR.length > 0 ? allR.reduce((a, b) => a + b, 0) / allR.length : 0;

  // 90-day streak & daily engine
  let prevRunning = 0;
  const computedDays: ComputedDayStatus[] = CURRICULUM_DATA.days.map((d) => {
    const dateIso = addDaysIso(state.config.startDate, d.day - 1);
    const dm = state.dailyMissions[d.day] || getEmptyDailyMission();
    const completedTasks = dm.tasks.filter((t) => t === 'Hoàn thành').length;
    const isFuture = dateIso > todayIso;

    let status: ComputedDayStatus['status'];
    if (isFuture) {
      status = 'Chưa tới ngày';
    } else if (dm.plannedRest) {
      status = 'Ngày nghỉ';
    } else if (dm.isMakeup) {
      status = 'Học bù (không tính Streak)';
    } else if (dm.actualMinutes >= state.config.streakThresholdMinutes && completedTasks === 7) {
      status = 'Đạt Streak';
    } else if (dm.actualMinutes > 0 || completedTasks > 0) {
      status = 'Hoàn thành một phần';
    } else if (dateIso === todayIso) {
      status = 'Đang chờ hôm nay';
    } else {
      status = 'Bỏ lỡ';
    }

    let runningStreak = 0;
    if (!isFuture) {
      if (status === 'Đạt Streak') {
        runningStreak = prevRunning + 1;
      } else if (status === 'Ngày nghỉ' || status === 'Đang chờ hôm nay') {
        runningStreak = prevRunning;
      } else {
        runningStreak = 0;
      }
      prevRunning = runningStreak;
    }

    // Strict non-double-counted XP per day
    let xpDay = 0;
    if (!isFuture) {
      if (status === 'Đạt Streak') xpDay += 50;
      if (dm.tasks[0] === 'Hoàn thành') xpDay += 15; // Vocab review
      if (dm.tasks[3] === 'Hoàn thành') xpDay += 10; // Listening
      if (dm.tasks[4] === 'Hoàn thành') xpDay += 10; // Reading
      if (dm.tasks[5] === 'Hoàn thành') xpDay += 20; // Daily check
    }

    const calendarStatus =
      dateIso === todayIso && overdueSrsCount > 0 && status !== 'Đạt Streak' ? 'Ôn tập quá hạn' : status;

    const colorCode: ComputedDayStatus['colorCode'] =
      calendarStatus === 'Đạt Streak'
        ? 'HT'
        : calendarStatus === 'Hoàn thành một phần' || calendarStatus === 'Học bù (không tính Streak)'
        ? 'MP'
        : calendarStatus === 'Bỏ lỡ'
        ? 'BL'
        : calendarStatus === 'Ôn tập quá hạn'
        ? 'QH'
        : calendarStatus === 'Ngày nghỉ'
        ? 'NG'
        : '..';

    // Per-day academic metrics
    const dayTests = testsSummary.filter((t) => t.day === d.day && t.answered > 0);
    const dayLis = LISTENING_LESSONS.filter((l) => l.day === d.day)
      .map((l) => state.listeningProgress[l.id]?.scorePct)
      .filter((s): s is number => typeof s === 'number' && s >= 0);
    const dayRdg = READING_LESSONS.filter((r) => r.day === d.day)
      .map((r) => state.readingProgress[r.id]?.scorePct)
      .filter((s): s is number => typeof s === 'number' && s >= 0);
    const dayGrm = GRAMMAR_LESSONS.filter((g) => g.day === d.day)
      .map((g) => state.grammarProgress[g.id]?.scorePct)
      .filter((s): s is number => typeof s === 'number' && s >= 0);

    const listeningAvg =
      dayTests.length > 0
        ? dayTests[0].listeningPct
        : dayLis.length > 0
        ? dayLis.reduce((a, b) => a + b, 0) / dayLis.length
        : 0;
    const readingAvg =
      dayTests.length > 0
        ? dayTests[0].readingPct
        : dayRdg.length > 0
        ? dayRdg.reduce((a, b) => a + b, 0) / dayRdg.length
        : 0;
    const grammarAvgDay = dayGrm.length > 0 ? dayGrm.reduce((a, b) => a + b, 0) / dayGrm.length : 0;

    const dayVoc = vocabMatrix.filter((v) => v.day === d.day);
    const vocabLearnedCount = dayVoc.filter((v) => v.mastery !== 'New').length;
    const vocabRememberedCount = dayVoc.filter(
      (v) => v.lastResult === 'Nhớ ngay' || v.lastResult === 'Nhớ sau gợi ý'
    ).length;

    const errorsCount = state.errors.filter((e) => e.date === dateIso).length;

    return {
      day: d.day,
      dateIso,
      phase: d.phase,
      topic: d.topic,
      plannedMinutes: d.alloc.total,
      actualMinutes: dm.actualMinutes || 0,
      completedTasks,
      plannedRest: dm.plannedRest,
      isMakeup: dm.isMakeup,
      status,
      calendarStatus,
      colorCode,
      runningStreak,
      xpDay,
      listeningAvg,
      readingAvg,
      grammarAvg: grammarAvgDay,
      vocabLearnedCount,
      vocabRememberedCount,
      errorsCount,
    };
  });

  // Streak KPIs
  const curIdxRaw = diffDaysIso(state.config.startDate, todayIso);
  const currentStreak =
    todayIso < state.config.startDate
      ? 0
      : computedDays[Math.min(89, Math.max(0, curIdxRaw))]?.runningStreak || 0;
  const longestStreak = Math.max(0, ...computedDays.map((d) => d.runningStreak));
  const totalStudyDays = computedDays.filter((d) => d.status === 'Đạt Streak').length;
  const totalMissedDays = computedDays.filter((d) => d.status === 'Bỏ lỡ').length;
  const plannedRestDays = computedDays.filter((d) => d.status === 'Ngày nghỉ').length;
  const totalMinutes = computedDays.reduce((s, d) => s + d.actualMinutes, 0);

  const w7Start = addDaysIso(todayIso, -6);
  const w7Pool = computedDays.filter((d) => d.dateIso >= w7Start && d.dateIso <= todayIso && d.status !== 'Ngày nghỉ' && d.status !== 'Đang chờ hôm nay');
  const weeklyConsistency = w7Pool.length > 0 ? w7Pool.filter((d) => d.status === 'Đạt Streak').length / w7Pool.length : 0;

  const m30Start = addDaysIso(todayIso, -29);
  const m30Pool = computedDays.filter((d) => d.dateIso >= m30Start && d.dateIso <= todayIso && d.status !== 'Ngày nghỉ' && d.status !== 'Đang chờ hôm nay');
  const monthlyConsistency = m30Pool.length > 0 ? m30Pool.filter((d) => d.status === 'Đạt Streak').length / m30Pool.length : 0;

  const pastEligible = computedDays.filter(
    (d) => d.dateIso <= todayIso && d.status !== 'Ngày nghỉ' && d.status !== 'Đang chờ hôm nay'
  );
  const overallCompletionRate = pastEligible.length > 0 ? totalStudyDays / pastEligible.length : 0;

  // XP & Level
  const dailyXp = computedDays.reduce((s, d) => s + d.xpDay, 0);
  const checkpointXp = testsSummary.slice(0, 8).filter((t) => t.status !== 'Chưa làm').length * 20;
  const mockXp = testsSummary.slice(8, 11).filter((t) => t.status !== 'Chưa làm').length * 100;
  const totalXp = dailyXp + checkpointXp + mockXp;

  const level =
    totalXp >= 5000
      ? 'TOEIC Master'
      : totalXp >= 3000
      ? 'Advanced Learner'
      : totalXp >= 1500
      ? 'Intermediate'
      : totalXp >= 500
      ? 'Learner'
      : 'Beginner';
  const nextLevelXp =
    totalXp >= 5000 ? 0 : totalXp >= 3000 ? 5000 - totalXp : totalXp >= 1500 ? 3000 - totalXp : totalXp >= 500 ? 1500 - totalXp : 500 - totalXp;

  // 11 Achievements
  const d80 = testsSummary.find((t) => t.id === 'MOCK_D80')!;
  const d85 = testsSummary.find((t) => t.id === 'MOCK_D85')!;
  const d90 = testsSummary.find((t) => t.id === 'MOCK_D90')!;
  const achievements = [
    { id: 'first', name: 'First Day', desc: 'Hoàn thành tối thiểu 1 ngày Đạt Streak', unlocked: totalStudyDays >= 1, progress: `${totalStudyDays} / 1 ngày` },
    { id: 's7', name: '7-Day Streak', desc: 'Đạt chuỗi Longest Streak ≥ 7 ngày', unlocked: longestStreak >= 7, progress: `${longestStreak} / 7 ngày` },
    { id: 's14', name: '14-Day Streak', desc: 'Đạt chuỗi Longest Streak ≥ 14 ngày', unlocked: longestStreak >= 14, progress: `${longestStreak} / 14 ngày` },
    { id: 's30', name: '30-Day Streak', desc: 'Đạt chuỗi Longest Streak ≥ 30 ngày', unlocked: longestStreak >= 30, progress: `${longestStreak} / 30 ngày` },
    { id: 's50', name: '50-Day Streak', desc: 'Đạt chuỗi Longest Streak ≥ 50 ngày', unlocked: longestStreak >= 50, progress: `${longestStreak} / 50 ngày` },
    { id: 'finisher', name: '90-Day Finisher', desc: 'Đạt ≥80 ngày hoàn thành & thi xong MOCK_D90', unlocked: totalStudyDays >= 80 && d90.answered >= 180, progress: `${totalStudyDays}/80d · M90: ${d90.answered}/200` },
    { id: 'vocab', name: 'Vocabulary Master', desc: 'Đạt ≥200 từ Mastered & Nhớ 30 ngày ≥80%', unlocked: masteredCount >= 200 && retentionD30 >= 0.8, progress: `${masteredCount}/200 · D30: ${Math.round(retentionD30 * 100)}%` },
    { id: 'grammar', name: 'Grammar Master', desc: 'Hoàn thành ≥38/42 bài Ngữ pháp & ĐTB ≥80%', unlocked: grammarCompleted >= 38 && grammarAvg >= 0.8, progress: `${grammarCompleted}/42 · ĐTB: ${Math.round(grammarAvg * 100)}%` },
    { id: 'listen', name: 'Listening Explorer', desc: 'Hoàn thành ≥30/36 bài Nghe 4 bước & ĐTB ≥75%', unlocked: listeningCompleted4 >= 30 && listeningLessonAvg >= 0.75, progress: `${listeningCompleted4}/36 · ĐTB: ${Math.round(listeningLessonAvg * 100)}%` },
    { id: 'read', name: 'Reading Expert', desc: 'Hoàn thành ≥25/30 bài Đọc & ĐTB ≥75%', unlocked: readingCompleted >= 25 && readingLessonAvg >= 0.75, progress: `${readingCompleted}/30 · ĐTB: ${Math.round(readingLessonAvg * 100)}%` },
    { id: 'mock', name: 'Mock Test Champion', desc: 'Hoàn thành 3 Mock (D80/85/90) & D90 L≥70%, R≥70%', unlocked: d80.answered >= 25 && d85.answered >= 25 && d90.answered >= 180 && d90.listeningPct >= 0.7 && d90.readingPct >= 0.7, progress: `D90 L:${Math.round(d90.listeningPct * 100)}% R:${Math.round(d90.readingPct * 100)}%` },
  ];

  // Error Notebook Analytics
  const errByCategory = ERROR_CATEGORIES.map((cat) => {
    const count = state.errors.filter((e) => e.category === cat).length;
    return {
      category: cat,
      count,
      share: state.errors.length > 0 ? count / state.errors.length : 0,
      alert: count === 0 ? 'Ổn định' : count >= 5 ? 'Khẩn cấp — Ôn ngay' : count >= 3 ? 'Cần chú ý' : 'Theo dõi',
    };
  });
  const errByPart = PARTS_LIST.map((pt) => {
    const count = state.errors.filter((e) => e.part === pt).length;
    return { part: pt, count, share: state.errors.length > 0 ? count / state.errors.length : 0 };
  });
  const errFixedCount = state.errors.filter((e) => e.status === 'Đã khắc phục').length;
  const errFixRate = state.errors.length > 0 ? errFixedCount / state.errors.length : 0;

  // Weekly Review (Weeks 1..13)
  const weeks = Array.from({ length: 13 }, (_, w) => {
    const d1 = w * 7 + 1;
    const d2 = Math.min(90, d1 + 6);
    const slice = computedDays.filter((x) => x.day >= d1 && x.day <= d2);
    const startIso = slice[0]?.dateIso || '';
    const endIso = slice[slice.length - 1]?.dateIso || '';
    const mins = slice.reduce((s, x) => s + x.actualMinutes, 0);
    const streakDays = slice.filter((x) => x.status === 'Đạt Streak').length;
    const vocLearned = slice.reduce((s, x) => s + x.vocabLearnedCount, 0);
    const vocRem = slice.reduce((s, x) => s + x.vocabRememberedCount, 0);
    const lVals = slice.map((x) => x.listeningAvg).filter((v) => v > 0);
    const rVals = slice.map((x) => x.readingAvg).filter((v) => v > 0);
    const gVals = slice.map((x) => x.grammarAvg).filter((v) => v > 0);
    const weekErrs = state.errors.filter((e) => e.date >= startIso && e.date <= endIso).length;
    const completionPct = slice.length > 0 ? streakDays / slice.length : 0;
    const lisAvg = lVals.length > 0 ? lVals.reduce((a, b) => a + b, 0) / lVals.length : 0;
    const rdgAvg = rVals.length > 0 ? rVals.reduce((a, b) => a + b, 0) / rVals.length : 0;
    const grmAvg = gVals.length > 0 ? gVals.reduce((a, b) => a + b, 0) / gVals.length : 0;

    let autoGoal = 'Duy trì đà tốt — Nâng tốc độ và độ chính xác';
    if (startIso > todayIso) autoGoal = 'Chưa tới tuần học này';
    else if (mins === 0) autoGoal = 'Bắt đầu ngay phiên học và giữ lịch cố định hằng ngày';
    else if (completionPct < 0.7) autoGoal = 'Ưu tiên khôi phục kỷ luật ≥5/7 ngày tuần tới';
    else if (lisAvg > 0 && lisAvg < 0.7) autoGoal = 'Tăng thời lượng Listening Shadowing + Dictation tuần tới';
    else if (rdgAvg > 0 && rdgAvg < 0.7) autoGoal = 'Tăng luyện Scanning/Reading bấm giờ tuần tới';
    else if (weekErrs >= 5) autoGoal = `Dành 20p sửa dứt điểm ${weekErrs} lỗi mới trong Error Notebook`;

    return {
      week: w + 1,
      d1,
      d2,
      plannedDays: slice.length,
      startIso,
      endIso,
      mins,
      streakDays,
      vocLearned,
      recallPct: vocLearned > 0 ? vocRem / vocLearned : 0,
      lisAvg,
      rdgAvg,
      grmAvg,
      errors: weekErrs,
      completionPct,
      autoGoal,
    };
  });

  // 7 Milestones & 12 Adaptive Learning Rules (Section 29-30)
  const milestoneDefs = [
    { day: 'Ngày 10', phase: 'GĐ 1: Foundation', obj: 'Nắm IPA cơ bản, 9 từ loại, 6 mẫu câu & 4 thì cơ bản', cond: 'Tổng ≥70%; L≥65%, R≥65%', testId: 'TEST_D10', tgt: 0.7, plan: 'Ôn lại GRM01–GRM10, nghe lại LIS01–LIS06 tốc độ 0.85x trước khi học Ngày 11.' },
    { day: 'Ngày 20', phase: 'GĐ 1: Foundation', obj: 'Hoàn thiện nền tảng câu đơn, mạo từ, đại từ, giới từ & Part 1–2', cond: 'Tổng ≥75%; L≥70%, R≥70%', testId: 'TEST_D20', tgt: 0.75, plan: 'Sửa sạch lỗi GRM11–GRM16 và dọn hết từ Relearning trước GĐ 2.' },
    { day: 'Ngày 30', phase: 'GĐ 2: Basic English', obj: 'Present Perfect, SVA, Modals, Gerund/Infinitive, Passive', cond: 'Tổng ≥75%; L≥70%, R≥70%', testId: 'TEST_D30', tgt: 0.75, plan: 'Củng cố GRM17–GRM27 + làm lại toàn bộ câu sai Part 5.' },
    { day: 'Ngày 40', phase: 'GĐ 2: Basic English', obj: 'Đọc email/thông báo/bài báo ngắn & nghe hội thoại/thông báo', cond: 'Tổng ≥75%; L≥70%, R≥70%', testId: 'TEST_D40', tgt: 0.75, plan: 'Chưa sang GĐ 3 nếu <65%; củng cố GRM28–GRM34 và nghe lại LIS21–LIS36.' },
    { day: 'Ngày 55', phase: 'GĐ 3: TOEIC Found.', obj: 'Nắm trọn cấu trúc, chiến lược & bẫy của đủ 7 Part TOEIC', cond: 'Tổng ≥70%; L≥65%, R≥65%', testId: 'TEST_D55', tgt: 0.7, plan: 'Luyện trực tiếp Part thấp điểm nhất trên Ngân hàng 140 câu trước GĐ 4.' },
    { day: 'Ngày 75', phase: 'GĐ 4: TOEIC Intens.', obj: 'Kiểm soát tốc độ, Paraphrasing, Graphic & Double/Triple', cond: 'Tổng ≥75%; L≥70%, R≥70%', testId: 'TEST_D75', tgt: 0.75, plan: 'Sprint vá lỗi 2 Part yếu nhất trước Mock Test #1 Ngày 80.' },
    { day: 'Ngày 90', phase: 'GĐ 5: Mock Test', obj: 'Đề Full 200 câu 120 phút cân bằng Listening & Reading', cond: 'Tổng ≥75%; L≥75%, R≥75%', testId: 'MOCK_D90', tgt: 0.75, plan: 'Xem Báo cáo 7 Part; nếu dưới ngưỡng sẵn sàng 700+, lên kế hoạch nối tiếp 30–45 ngày.' },
  ];

  const milestones = milestoneDefs.map((m) => {
    const tr = testsSummary.find((t) => t.id === m.testId)!;
    const passed = tr.answered > 0 && tr.listeningPct >= m.tgt - 0.05 && tr.readingPct >= m.tgt - 0.05 && tr.totalPct >= m.tgt;
    const weakNote =
      tr.answered === 0
        ? 'Chưa có dữ liệu'
        : tr.listeningPct < tr.readingPct - 0.1
        ? 'Listening yếu rõ hơn Reading'
        : tr.readingPct < tr.listeningPct - 0.1
        ? 'Reading yếu rõ hơn Listening'
        : tr.totalPct < m.tgt
        ? 'Yếu đều cả hai kỹ năng'
        : 'Hai kỹ năng cân bằng';
    return { ...m, result: tr, passed, weakNote };
  });

  const p1 = partStats[0];
  const p2 = partStats[1];
  const p34Att = partStats[2].attempted + partStats[3].attempted;
  const p34Acc = p34Att > 0 ? (partStats[2].correct + partStats[3].correct) / p34Att : 0;
  const p7 = partStats[6];
  const wordFormErrors = errByCategory.find((e) => e.category === 'Sai từ loại')?.count || 0;
  const soundErrorsAll = (errByCategory.find((e) => e.category === 'Không nhận ra âm')?.count || 0) + listeningSoundErrors;
  const timeErrorsP7 = errByCategory.find((e) => e.category === 'Thiếu thời gian')?.count || 0;
  const d40Test = testsSummary.find((t) => t.id === 'TEST_D40')!;
  const lrDiff = combinedListeningPct > 0 && combinedReadingPct > 0 ? Math.abs(combinedListeningPct - combinedReadingPct) : 0;

  const adaptiveRules = [
    {
      id: 'ADP01', area: 'Listening Part 1', threshold: '< 70%', valueDisplay: `${Math.round(p1.accuracy * 100)}%`,
      status: p1.attempted === 0 ? 'CHƯA ĐỦ DỮ LIỆU' : p1.accuracy < 0.7 ? 'KÍCH HOẠT' : 'ỔN ĐỊNH',
      priority: 'ƯU TIÊN CAO', targetPage: 'listening_reading' as const,
      reason: 'Tỷ lệ đúng Part 1 dưới 70%: hay nhầm hành động (is V-ing) vs trạng thái (is V3) hoặc bẫy đồng âm.',
      action: 'Ôn lại LIS07–LIS12 và phân tích toàn bộ câu sai Part 1 trong Error Notebook.',
    },
    {
      id: 'ADP02', area: 'Listening Part 2', threshold: '< 70%', valueDisplay: `${Math.round(p2.accuracy * 100)}%`,
      status: p2.attempted === 0 ? 'CHƯA ĐỦ DỮ LIỆU' : p2.accuracy < 0.7 ? 'KÍCH HOẠT' : 'ỔN ĐỊNH',
      priority: 'KHẨN CẤP', targetPage: 'practice_mock' as const,
      reason: 'Part 2 dưới 70% (chiếm 25/100 câu Listening): chưa phản xạ kịp từ để hỏi hoặc dính bẫy lặp từ.',
      action: 'Luyện tập Question-Response (LIS13–20 & QBK013–036) hằng ngày ở chế độ Nghe Mù.',
    },
    {
      id: 'ADP03', area: 'Listening Part 3–4', threshold: '< 70%', valueDisplay: `${Math.round(p34Acc * 100)}%`,
      status: p34Att === 0 ? 'CHƯA ĐỦ DỮ LIỆU' : p34Acc < 0.7 ? 'KÍCH HOẠT' : 'ỔN ĐỊNH',
      priority: 'KHẨN CẤP', targetPage: 'listening_reading' as const,
      reason: 'Part 3–4 chiếm 69/100 câu Listening nhưng tỷ lệ đúng <70%: thiếu kỹ năng đọc trước câu hỏi & Paraphrasing.',
      action: 'Luyện đọc 3 câu hỏi trước khi bật âm + lập danh sách cặp Paraphrasing từ Transcript LIS21–36.',
    },
    {
      id: 'ADP04', area: 'Âm thanh & IPA', threshold: '≥ 3 lỗi', valueDisplay: `${soundErrorsAll} lỗi`,
      status: soundErrorsAll >= 3 ? 'KÍCH HOẠT' : 'ỔN ĐỊNH',
      priority: 'ƯU TIÊN CAO', targetPage: 'foundation' as const,
      reason: 'Ghi nhận ≥3 lỗi "Không nhận ra âm": biết mặt chữ nhưng tai chưa quen nối âm/đuôi âm/giọng bản xứ.',
      action: 'Mở Thư viện 44 IPA + Quy tắc -s/-ed & thực hiện Shadowing tốc độ 0.85x.',
    },
    {
      id: 'ADP05', area: 'Part 5 Word Forms', threshold: '≥ 3 lỗi', valueDisplay: `${wordFormErrors} lỗi`,
      status: wordFormErrors >= 3 ? 'KÍCH HOẠT' : 'ỔN ĐỊNH',
      priority: 'ƯU TIÊN CAO', targetPage: 'foundation' as const,
      reason: 'Sai ≥3 câu nhóm "Sai từ loại": chưa nhận diện nhanh hậu tố từ loại hoặc nhầm ngoại lệ (-al, -ly).',
      action: 'Ôn Bảng Hậu tố Word Form + Word Family trong Từ vựng & GRM03, GRM33.',
    },
    {
      id: 'ADP06', area: 'Ngữ pháp nền tảng', threshold: '< 75%', valueDisplay: `${Math.round(grammarAvg * 100)}%`,
      status: grammarCompleted === 0 && grammarScored.length === 0 ? 'CHƯA ĐỦ DỮ LIỆU' : grammarAvg < 0.75 ? 'KÍCH HOẠT' : 'ỔN ĐỊNH',
      priority: 'KHẨN CẤP', targetPage: 'grammar' as const,
      reason: 'Điểm tự kiểm tra Ngữ pháp <75%: nền tảng cấu trúc câu còn lỏng, không nên học mẹo vội.',
      action: 'Tạm dừng chuyển bài phụ thuộc; củng cố các chủ điểm đánh dấu "Cần ôn lại" trong Ngữ pháp.',
    },
    {
      id: 'ADP07', area: 'Reading Part 7 & Tốc độ', threshold: '< 70% hoặc ≥2 lỗi TG', valueDisplay: `${Math.round(p7.accuracy * 100)}%`,
      status: p7.attempted === 0 && timeErrorsP7 < 2 ? 'CHƯA ĐỦ DỮ LIỆU' : (p7.attempted > 0 && p7.accuracy < 0.7) || timeErrorsP7 >= 2 ? 'KÍCH HOẠT' : 'ỔN ĐỊNH',
      priority: 'KHẨN CẤP', targetPage: 'listening_reading' as const,
      reason: 'Part 7 dưới 70% hoặc phát sinh ≥2 lỗi "Thiếu thời gian": sa lầy dịch từng chữ.',
      action: 'Luyện Skimming/Scanning bấm giờ trên RDG19–30 & QBK125–140 (55s/câu).',
    },
    {
      id: 'ADP08', area: 'Từ vựng hay quên', threshold: '≥ 10 từ', valueDisplay: `${relearningCount} từ`,
      status: relearningCount >= 10 ? 'KÍCH HOẠT' : 'ỔN ĐỊNH',
      priority: 'ƯU TIÊN CAO', targetPage: 'vocab' as const,
      reason: 'Có ≥10 từ rơi về trạng thái "Relearning": nạp từ mới nhanh khi từ cũ chưa bám rễ.',
      action: 'Ưu tiên lọc mục "Cần học lại (Relearning)" ở Spaced Repetition và tự đặt câu ví dụ.',
    },
    {
      id: 'ADP09', area: 'Ôn tập SRS quá hạn', threshold: '> 0 từ', valueDisplay: `${overdueSrsCount} từ`,
      status: overdueSrsCount > 0 ? 'KÍCH HOẠT' : 'ỔN ĐỊNH',
      priority: 'CẦN CHÚ Ý', targetPage: 'vocab' as const,
      reason: 'Tồn đọng từ quá hạn Spaced Repetition: để lâu sẽ đứt đường cong trí nhớ Ebbinghaus.',
      action: 'Dành 20 phút đầu hôm nay xử lý sạch 100% hàng đợi "Quá hạn" trong Từ vựng SRS.',
    },
    {
      id: 'ADP10', area: 'Cân bằng Listening vs Reading', threshold: 'Lệch ≥ 15%', valueDisplay: `${Math.round(lrDiff * 100)}%`,
      status: combinedListeningPct === 0 || combinedReadingPct === 0 ? 'CHƯA ĐỦ DỮ LIỆU' : lrDiff >= 0.15 ? 'KÍCH HOẠT' : 'ỔN ĐỊNH',
      priority: 'CẦN CHÚ Ý', targetPage: 'today' as const,
      reason: 'Chênh lệch giữa Listening và Reading ≥15%: kỹ năng yếu có thể kéo tụt kết quả thực tế.',
      action: 'Cộng thêm 15p/ngày cho kỹ năng thấp hơn trong 7 ngày tới (vẫn giữ đủ tổng thời lượng ngày).',
    },
    {
      id: 'ADP11', area: 'Tính kỷ luật & Thói quen', threshold: '< 70% tuần', valueDisplay: `${Math.round(weeklyConsistency * 100)}%`,
      status: totalStudyDays + totalMissedDays === 0 ? 'CHƯA ĐỦ DỮ LIỆU' : weeklyConsistency < 0.7 ? 'KÍCH HOẠT' : 'ỔN ĐỊNH',
      priority: 'ƯU TIÊN CAO', targetPage: 'today' as const,
      reason: 'Tỷ lệ duy trì 7 ngày gần nhất <70%: nguy cơ đứt mạch trí nhớ và thiếu tổng giờ tích lũy.',
      action: 'Chốt khung giờ học cố định hoặc chia 150p thành 3 chặng 50p trong ngày.',
    },
    {
      id: 'ADP12', area: 'Kiểm định Khả thi 700+', threshold: 'Đầu vào <30% hoặc D40 <55%',
      valueDisplay: `${Math.round((d40Test.answered > 0 ? d40Test.totalPct : diag.totalPct) * 100)}%`,
      status:
        diag.answered < 20 && d40Test.answered === 0
          ? 'CHƯA ĐỦ DỮ LIỆU'
          : (diag.answered >= 20 && diag.totalPct < 0.3) || (d40Test.answered > 0 && d40Test.totalPct < 0.55)
          ? 'KÍCH HOẠT'
          : 'ỔN ĐỊNH',
      priority: 'CẢNH BÁO LỘ TRÌNH', targetPage: 'diagnostic' as const,
      reason: 'Dữ liệu thực tế cho thấy nền tảng khởi đầu/tốc độ hiện tại chưa tương thích 700+ trong đúng 90 ngày (225h).',
      action: 'Đặt mốc trung gian thực tế 500–600 sau 90 ngày và nối tiếp chu kỳ 2 (45–60 ngày) lên 700+.',
    },
  ];

  // Phase summary (5 phases)
  const phaseDefs = [
    { name: 'GĐ 1: English Foundation', d1: 1, d2: 20 },
    { name: 'GĐ 2: Basic English', d1: 21, d2: 40 },
    { name: 'GĐ 3: TOEIC Foundation', d1: 41, d2: 55 },
    { name: 'GĐ 4: TOEIC Intensive', d1: 56, d2: 75 },
    { name: 'GĐ 5: Mock Test', d1: 76, d2: 90 },
  ];
  const phaseStats = phaseDefs.map((ph) => {
    const pDays = computedDays.filter((d) => d.day >= ph.d1 && d.day <= ph.d2);
    const completed = pDays.filter((d) => d.status === 'Đạt Streak').length;
    const missed = pDays.filter((d) => d.status === 'Bỏ lỡ').length;
    const vocMastered = vocabMatrix.filter((v) => v.day >= ph.d1 && v.day <= ph.d2 && v.mastery === 'Mastered').length;
    const vocTotal = vocabMatrix.filter((v) => v.day >= ph.d1 && v.day <= ph.d2).length;
    return {
      ...ph,
      totalDays: pDays.length,
      completed,
      missed,
      progressPct: pDays.length > 0 ? completed / pDays.length : 0,
      vocMastered,
      vocTotal,
    };
  });

  // Quick QBank totals
  const qbAttempted = Object.values(state.qbankAttempts).filter((a) => a.choice).length;
  const qbCorrect = QBANK_QS.filter((q) => state.qbankAttempts[q.id]?.choice === q.answer).length;

  return {
    todayIso,
    vocabMatrix,
    diag,
    testsSummary,
    computedDays,
    currentStreak,
    longestStreak,
    totalStudyDays,
    totalMissedDays,
    plannedRestDays,
    totalMinutes,
    weeklyConsistency,
    monthlyConsistency,
    overallCompletionRate,
    totalXp,
    level,
    nextLevelXp,
    achievements,
    overdueSrsCount,
    dueTodaySrsCount,
    relearningCount,
    masteredCount,
    learnedVocabCount,
    retentionTotal,
    retentionD7,
    retentionD30,
    grammarCompleted,
    grammarAvg,
    listeningCompleted4,
    listeningLessonAvg,
    readingCompleted,
    readingLessonAvg,
    combinedListeningPct,
    combinedReadingPct,
    partStats,
    errByCategory,
    errByPart,
    errFixRate,
    weeks,
    milestones,
    adaptiveRules,
    activeAdaptiveCount: adaptiveRules.filter((r) => r.status === 'KÍCH HOẠT').length,
    phaseStats,
    qbAttempted,
    qbCorrect,
  };
}
