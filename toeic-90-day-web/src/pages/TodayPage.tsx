import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flame,
  Headphones,
  HelpCircle,
  PlayCircle,
  Settings,
  Sparkles,
  Target,
} from 'lucide-react';
import { CURRICULUM_DATA } from '../data';
import type {
  AppState,
  DailyMissionEntry,
  PageId,
  TaskStatus,
  UserConfig,
} from '../types/learning';
import { addDaysIso, computeFullAnalytics, getEmptyDailyMission } from '../utils/learningEngine';

interface TodayPageProps {
  state: AppState;
  analytics: ReturnType<typeof computeFullAnalytics>;
  activeDay: number;
  setActiveDay: (d: number) => void;
  onUpdateConfig: (patch: Partial<UserConfig>) => void;
  onUpdateDailyMission: (day: number, patch: Partial<DailyMissionEntry>) => void;
  onNavigate: (page: PageId, context?: { day?: number; itemId?: string; tab?: string }) => void;
}

const TASK_STATUS_OPTIONS: TaskStatus[] = ['Chưa bắt đầu', 'Đang thực hiện', 'Hoàn thành', 'Cần học lại'];

export const TodayPage: React.FC<TodayPageProps> = ({
  state,
  analytics,
  activeDay,
  setActiveDay,
  onUpdateConfig,
  onUpdateDailyMission,
  onNavigate,
}) => {
  const [showConfig, setShowConfig] = useState(false);
  const [showGuideRules, setShowGuideRules] = useState(false);

  const dayPlan = CURRICULUM_DATA.days.find((d) => d.day === activeDay) || CURRICULUM_DATA.days[0];
  const dayComputed = analytics.computedDays.find((d) => d.day === activeDay) || analytics.computedDays[0];
  const dm = state.dailyMissions[activeDay] || getEmptyDailyMission();
  const isFuture = dayComputed.dateIso > analytics.todayIso;

  const setTaskStatus = (idx: number, status: TaskStatus) => {
    const nextTasks = [...dm.tasks] as DailyMissionEntry['tasks'];
    nextTasks[idx] = status;
    onUpdateDailyMission(activeDay, { tasks: nextTasks });
  };

  const stages = [
    {
      taskIdx: 0,
      label: 'Chặng 1: Ôn từ cũ (Spaced Repetition)',
      mins: dayPlan.alloc.vocabReview,
      xpHint: '+15 XP',
      desc:
        activeDay === 1
          ? 'Ngày 1 chưa có từ cũ → ôn Bảng Alphabet & 44 âm IPA nền tảng.'
          : `Xử lý ${analytics.overdueSrsCount} từ quá hạn & ${analytics.dueTodaySrsCount} từ đến hạn ôn (D+1/3/7/14/30) bằng Active Recall.`,
      ctaText: activeDay === 1 ? 'Mở Bảng IPA & Alphabet' : 'Mở Hàng đợi SRS hôm nay',
      onGo: () => onNavigate(activeDay === 1 ? 'foundation' : 'vocab', { tab: activeDay === 1 ? 'ipa' : 'srs' }),
      icon: Sparkles,
      accentCls: 'border-amber-200 bg-amber-50/60',
    },
    {
      taskIdx: 1,
      label: 'Chặng 2: Học 4 gốc từ mới (Word Family + Collocations)',
      mins: dayPlan.alloc.vocabNew,
      xpHint: 'Thuộc sâu',
      desc: `Học sâu 4 gốc từ của Ngày ${activeDay} (${dayPlan.linked.voc.join(', ') || 'Ngân hàng từ'}): nghe loa US/UK, xem Word Family & đặt 1 câu ví dụ.`,
      ctaText: `Mở Từ vựng Ngày ${activeDay}`,
      onGo: () => onNavigate('vocab', { day: activeDay, tab: 'bank' }),
      icon: BookOpen,
      accentCls: 'border-sky-200 bg-sky-50/60',
    },
    {
      taskIdx: 2,
      label: 'Chặng 3: Học Ngữ pháp từ bản chất',
      mins: dayPlan.alloc.grammar,
      xpHint: 'Hiểu S-V-O',
      desc:
        dayPlan.linked.grm.length > 0
          ? `Chủ điểm liên kết: ${dayPlan.linked.grm.join(', ')}. Đọc Định nghĩa → Công thức → Phân tích S-V-O → Làm trắc nghiệm cuối bài.`
          : 'Ôn tập chủ điểm ngữ pháp yếu hoặc thực hành câu hỏi Part 5 trong Ngân hàng câu hỏi.',
      ctaText: dayPlan.linked.grm.length > 0 ? `Mở ${dayPlan.linked.grm[0]}` : 'Mở Ngữ pháp / Part 5',
      onGo: () =>
        dayPlan.linked.grm.length > 0
          ? onNavigate('grammar', { itemId: dayPlan.linked.grm[0] })
          : onNavigate('grammar', { day: activeDay }),
      icon: Compass,
      accentCls: 'border-indigo-200 bg-indigo-50/60',
    },
    {
      taskIdx: 3,
      label: 'Chặng 4: Luyện Nghe 4 bước vàng (Blind → Transcript → Shadowing)',
      mins: dayPlan.alloc.listening,
      xpHint: '+10 XP',
      desc:
        dayPlan.linked.lis.length > 0
          ? `Bài nghe ${dayPlan.linked.lis.join(', ')}: Nghe mù TTS → Bắt từ khóa → Mở Transcript soi nối âm → Shadowing nhại to.`
          : 'Luyện nghe Part 1–4 ở Ngân hàng câu hỏi / Đề thi thử ở chế độ Nghe Mù.',
      ctaText: dayPlan.linked.lis.length > 0 ? `Mở ${dayPlan.linked.lis[0]}` : 'Mở Phòng Luyện Nghe',
      onGo: () =>
        dayPlan.linked.lis.length > 0
          ? onNavigate('listening_reading', { tab: 'listening', itemId: dayPlan.linked.lis[0] })
          : onNavigate('listening_reading', { tab: 'listening' }),
      icon: Headphones,
      accentCls: 'border-cyan-200 bg-cyan-50/60',
    },
    {
      taskIdx: 4,
      label: 'Chặng 5: Luyện Đọc hiểu & Tìm dẫn chứng',
      mins: dayPlan.alloc.reading,
      xpHint: '+10 XP',
      desc:
        dayPlan.linked.rdg.length > 0
          ? `Bài đọc ${dayPlan.linked.rdg.join(', ')}: Đọc câu hỏi trước → Scan từ khóa → Tìm câu trích dẫn Exact Quote.`
          : `Luyện tập câu hỏi Đọc hiểu (${dayPlan.linked.qbk.length > 0 ? dayPlan.linked.qbk.join(', ') : 'Part 5–7'}) đúng thời gian mục tiêu.`,
      ctaText: dayPlan.linked.rdg.length > 0 ? `Mở ${dayPlan.linked.rdg[0]}` : 'Mở Đọc hiểu / Question Bank',
      onGo: () =>
        dayPlan.linked.rdg.length > 0
          ? onNavigate('listening_reading', { tab: 'reading', itemId: dayPlan.linked.rdg[0] })
          : onNavigate('practice_mock', { tab: 'qbank' }),
      icon: Target,
      accentCls: 'border-teal-200 bg-teal-50/60',
    },
    {
      taskIdx: 5,
      label: 'Chặng 6: Kiểm tra ngắn & Phân tích 100% lỗi sai',
      mins: dayPlan.alloc.reviewError,
      xpHint: '+20 XP KT',
      desc:
        dayPlan.linked.tests.length > 0
          ? `HÔM NAY CÓ MỐC ĐÁNH GIÁ (${dayPlan.linked.tests.join(', ')})! Hoàn thành bài kiểm tra và lưu mọi câu sai vào Error Notebook.`
          : 'Ôn lại câu làm sai hôm nay, ghi 1 trong 9 nhóm nguyên nhân & cách tránh vào Error Notebook (Nhiệm vụ 6 & 7).',
      ctaText: dayPlan.linked.tests.includes('DANH_GIA_DAU_VAO')
        ? 'Làm Đánh giá Đầu vào (40Q)'
        : dayPlan.linked.tests.length > 0
        ? `Mở ${dayPlan.linked.tests[0]}`
        : 'Mở Error Notebook',
      onGo: () =>
        dayPlan.linked.tests.includes('DANH_GIA_DAU_VAO')
          ? onNavigate('diagnostic')
          : dayPlan.linked.tests.length > 0
          ? onNavigate('practice_mock', { tab: 'exams', itemId: dayPlan.linked.tests[0] })
          : onNavigate('errors_adaptive'),
      icon: AlertTriangle,
      accentCls: dayPlan.linked.tests.length > 0 ? 'border-rose-300 bg-rose-50/80' : 'border-slate-200 bg-slate-50',
    },
  ];

  const markAllSevenDone = () => {
    const nextTasks: DailyMissionEntry['tasks'] = [
      'Hoàn thành',
      'Hoàn thành',
      'Hoàn thành',
      'Hoàn thành',
      'Hoàn thành',
      'Hoàn thành',
      'Hoàn thành',
    ];
    onUpdateDailyMission(activeDay, {
      tasks: nextTasks,
      actualMinutes: dm.actualMinutes > 0 ? dm.actualMinutes : dayPlan.alloc.total,
    });
  };

  const endDate = addDaysIso(state.config.startDate, 89);

  return (
    <div className="space-y-5">
      {/* Top Hero Welcome & Quick Actions */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 p-5 text-white shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-teal-200">
              <span>PERSONAL LEARNING OS · 90 NGÀY × 150 PHÚT = 225 GIỜ</span>
              <span>·</span>
              <span>Chu kỳ: {state.config.startDate} → {endDate}</span>
            </div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              Xin chào {state.config.name} — Lộ trình TOEIC từ mất gốc đến mục tiêu 700+
            </h1>
            <p className="mt-1 max-w-3xl text-sm text-slate-200">
              Học đúng nhịp 6 chặng mỗi ngày. Không giả định bạn đã biết IPA hay từ loại — học bản chất, Active Recall và Spaced Repetition D+1→D+30.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGuideRules((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <HelpCircle className="h-4 w-4" />
              <span>Cẩm nang cách học</span>
            </button>
            <button
              type="button"
              onClick={() => setShowConfig((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              <Settings className="h-4 w-4" />
              <span>Cấu hình (BAT_DAU)</span>
            </button>
          </div>
        </div>

        {/* Step 0 Banner if Diagnostic not completed */}
        {analytics.diag.answered < 20 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/40 bg-amber-500/15 px-4 py-3">
            <div className="text-sm">
              <strong className="text-amber-200">Bước 0 trước khi vào Ngày 1:</strong> Bạn đã làm{' '}
              <strong>{analytics.diag.answered}/40</strong> câu Kiểm tra Đầu vào. Hãy làm bài đánh giá (nghe TTS, không tra từ điển) để nhận cảnh báo trung thực về lộ trình 700+.
            </div>
            <button
              type="button"
              onClick={() => onNavigate('diagnostic')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-slate-900 hover:bg-amber-50"
            >
              <span>Làm Đánh giá Đầu vào ngay</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Collapsible Settings Drawer (mirrors BAT_DAU C6:C12) */}
      {showConfig && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Cấu hình cá nhân & Ngày bắt đầu (Đồng bộ logic BAT_DAU)</h2>
            <button type="button" onClick={() => setShowConfig(false)} className="text-xs font-semibold text-slate-600 underline">
              Đóng
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-semibold text-slate-700">
              Tên người học
              <input
                type="text"
                value={state.config.name}
                onChange={(e) => onUpdateConfig({ name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-900"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Ngày bắt đầu chu kỳ (Start Date)
              <input
                type="date"
                value={state.config.startDate}
                onChange={(e) => e.target.value && onUpdateConfig({ startDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-900"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Ngưỡng tối thiểu đạt Streak (phút/ngày)
              <input
                type="number"
                min={30}
                max={300}
                value={state.config.streakThresholdMinutes}
                onChange={(e) => onUpdateConfig({ streakThresholdMinutes: Math.max(30, Number(e.target.value) || 120) })}
                className="mt-1 w-full rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-900"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Giọng đọc Audio mặc định (TTS)
              <select
                value={state.config.preferredAccent}
                onChange={(e) => onUpdateConfig({ preferredAccent: e.target.value as 'US' | 'UK' })}
                className="mt-1 w-full rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-900"
              >
                <option value="US">Anh–Mỹ (en-US)</option>
                <option value="UK">Anh–Anh (en-GB)</option>
              </select>
            </label>
          </div>
          <p className="mt-2.5 text-xs text-amber-900">
            *Đổi Ngày bắt đầu sẽ tự động tính lại lịch 90 ngày và toàn bộ lịch ôn Spaced Repetition D+1, D+3, D+7, D+14, D+30 cho 360 từ.
          </p>
        </div>
      )}

      {/* Collapsible Practical Handbook (HUONG_DAN_HOC) */}
      {showGuideRules && (
        <div className="rounded-2xl border border-sky-200 bg-white p-4 shadow-sm">
          <h2 className="mb-2 text-sm font-bold text-slate-900">4 Nguyên tắc sống còn & Quy tắc Streak chặt</h2>
          <div className="grid grid-cols-1 gap-3 text-xs text-slate-700 md:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3">
              <strong className="text-slate-900">1. Chỉ cần thắng hôm nay:</strong> Cần tối thiểu{' '}
              <strong>{state.config.streakThresholdMinutes} phút</strong> + hoàn thành <strong>7/7 nhiệm vụ</strong> để được tính Đạt Streak. Không tính ngày tương lai, ngày học bù không sửa được Streak đã bỏ lỡ.
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <strong className="text-slate-900">2. Phải MỞ MIỆNG đọc to & Nghe mù:</strong> Dùng nút loa TTS phát trước rồi mới mở Transcript để luyện tai thực chiến; đọc to IPA và Shadowing để phản xạ âm thanh.
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <strong className="text-slate-900">3. Không chạy mẹo trước khi hiểu cấu trúc:</strong> 20 ngày đầu nắm chắc IPA, 9 từ loại và 6 mẫu câu `S + V + O`. Luôn hỏi <em>"Vì sao đúng và vì sao 3 đáp án kia sai?"</em>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <strong className="text-slate-900">4. Minh bạch mục tiêu 700+ (225 giờ):</strong> Theo Cambridge GLH, A0→B1 cần ~350–400h. 90 ngày × 150p = 225h giúp mất gốc hoàn toàn lên vùng nền tảng vững A2–B1- (~450–580), còn False Beginner A1+/A2 có cơ sở chạm 650–750+.
            </div>
          </div>
        </div>
      )}

      {/* Adaptive Urgent Alert Strip (if any active triggers) */}
      {analytics.activeAdaptiveCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          <div>
            <strong>Adaptive Learning phát hiện {analytics.activeAdaptiveCount} cảnh báo ưu tiên:</strong>{' '}
            {analytics.adaptiveRules
              .filter((r) => r.status === 'KÍCH HOẠT')
              .slice(0, 2)
              .map((r) => `${r.area} (${r.valueDisplay})`)
              .join(' · ')}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('errors_adaptive')}
            className="inline-flex items-center gap-1 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-800"
          >
            <span>Xem đề xuất khắc phục</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* DAY SELECTOR & DAILY COCKPIT */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveDay(Math.max(1, activeDay - 1))}
              disabled={activeDay <= 1}
              className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100 disabled:opacity-40"
              aria-label="Ngày trước"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">
                  NGÀY {activeDay} / 90
                </span>
                <span className="text-xs font-semibold text-teal-700">{dayPlan.phase}</span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <CalendarDays className="h-3.5 w-3.5" /> {dayComputed.dateIso}
                </span>
              </div>
              <h2 className="mt-1 text-base font-bold text-slate-900 sm:text-lg">{dayPlan.topic}</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveDay(Math.min(90, activeDay + 1))}
              disabled={activeDay >= 90}
              className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-100 disabled:opacity-40"
              aria-label="Ngày sau"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-medium text-slate-600">
              Chọn nhanh ngày:
              <select
                value={activeDay}
                onChange={(e) => setActiveDay(Number(e.target.value))}
                className="ml-1.5 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800"
              >
                {CURRICULUM_DATA.days.map((d) => (
                  <option key={d.day} value={d.day}>
                    Ngày {d.day}: {d.topic.slice(0, 42)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Objective & Outputs */}
        <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 lg:grid-cols-3">
          <div>
            <strong className="block text-slate-900">Mục tiêu buổi học:</strong>
            {dayPlan.objective}
          </div>
          <div>
            <strong className="block text-slate-900">Đầu ra cần đạt:</strong>
            {dayPlan.output}
          </div>
          <div>
            <strong className="block text-slate-900">Tiêu chí hoàn thành:</strong>
            {dayPlan.criteria}
          </div>
        </div>

        {/* DAILY MISSION TRACKING BAR (mirrors DAILY_MISSION) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3">
          <div className="flex flex-wrap items-center gap-4">
            <label className="text-xs font-semibold text-slate-800">
              Số phút thực học:
              <input
                type="number"
                min={0}
                max={600}
                value={dm.actualMinutes}
                onChange={(e) => onUpdateDailyMission(activeDay, { actualMinutes: Math.max(0, Number(e.target.value) || 0) })}
                className="ml-2 w-20 rounded-lg border border-amber-300 bg-white px-2 py-1 text-center text-sm font-bold text-slate-900"
              />
              <span className="ml-1 text-slate-500">/ {dayPlan.alloc.total}p</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={dm.plannedRest}
                onChange={(e) => onUpdateDailyMission(activeDay, { plannedRest: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>Ngày nghỉ có kế hoạch</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={dm.isMakeup}
                onChange={(e) => onUpdateDailyMission(activeDay, { isMakeup: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>Học bù (không tính Streak)</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                dayComputed.status === 'Đạt Streak'
                  ? 'bg-emerald-700 text-white'
                  : dayComputed.status === 'Hoàn thành một phần'
                  ? 'bg-emerald-100 text-emerald-900'
                  : dayComputed.status === 'Bỏ lỡ'
                  ? 'bg-rose-100 text-rose-800'
                  : dayComputed.status === 'Ngày nghỉ'
                  ? 'bg-slate-200 text-slate-700'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              {dayComputed.status} · +{dayComputed.xpDay} XP
            </span>
            {!isFuture && (
              <button
                type="button"
                onClick={markAllSevenDone}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Chốt xong 7/7 ({dayPlan.alloc.total}p)</span>
              </button>
            )}
          </div>
        </div>

        {isFuture && (
          <div className="mt-2 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
            Lưu ý (Quy tắc 8 Streak): Ngày {activeDay} ({dayComputed.dateIso}) nằm trong tương lai so với hôm nay ({analytics.todayIso}). Bạn vẫn có thể xem trước giáo trình, nhưng hệ thống sẽ giữ trạng thái <strong>Chưa tới ngày</strong> (0 XP) cho đến đúng ngày lịch.
          </div>
        )}

        {/* 6 GUIDED STAGES + TASK 7 ERROR CHECKLIST */}
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {stages.map((st) => {
            const Icon = st.icon;
            const curStatus = dm.tasks[st.taskIdx];
            return (
              <div key={st.taskIdx} className={`flex flex-col justify-between rounded-xl border p-3.5 ${st.accentCls}`}>
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-800 shadow-sm">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{st.label}</h3>
                        <div className="text-xs font-medium text-slate-600">
                          {st.mins} phút · {st.xpHint}
                        </div>
                      </div>
                    </div>
                    <select
                      value={curStatus}
                      onChange={(e) => setTaskStatus(st.taskIdx, e.target.value as TaskStatus)}
                      className={`rounded-lg border px-2 py-1 text-xs font-semibold ${
                        curStatus === 'Hoàn thành'
                          ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                          : curStatus === 'Cần học lại'
                          ? 'border-amber-400 bg-amber-100 text-amber-900'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {TASK_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-700">{st.desc}</p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-2.5">
                  <button
                    type="button"
                    onClick={st.onGo}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span>{st.ctaText}</span>
                  </button>
                  {curStatus !== 'Hoàn thành' && (
                    <button
                      type="button"
                      onClick={() => setTaskStatus(st.taskIdx, 'Hoàn thành')}
                      className="text-xs font-semibold text-emerald-800 hover:underline"
                    >
                      ✓ Đánh dấu xong
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Task 7 (Error Analysis Checklist item + Daily Notes) */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-800">Nhiệm vụ 7/7 — Phân tích & lưu Sổ Lỗi Sai:</span>
            <select
              value={dm.tasks[6]}
              onChange={(e) => setTaskStatus(6, e.target.value as TaskStatus)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                dm.tasks[6] === 'Hoàn thành'
                  ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                  : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              {TASK_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            placeholder="Ghi chú nhanh buổi học hôm nay (VD: còn nhầm /iː/ vs /ɪ/, cần nghe lại LIS01)..."
            value={dm.notes}
            onChange={(e) => onUpdateDailyMission(activeDay, { notes: e.target.value })}
            className="min-w-[260px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800"
          />
        </div>

        {/* Full Pedagogical Instructions Accordion */}
        <details className="mt-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs">
          <summary className="cursor-pointer font-bold text-slate-800">
            Xem hướng dẫn chi tiết từng bước của Ngày {activeDay} (trong sheet LO_TRINH_90_NGAY)
          </summary>
          <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-2 leading-relaxed text-slate-700">
            <p>
              <strong>Mã bài liên kết:</strong> {dayPlan.linkedCodes}
            </p>
            <p className="whitespace-pre-line">
              <strong>Cách thực hiện chi tiết:</strong> {dayPlan.stepsDetail}
            </p>
            <p>
              <strong>Tài liệu & Số lượng bài:</strong> {dayPlan.materials}
            </p>
          </div>
        </details>
      </div>
    </div>
  );
};
