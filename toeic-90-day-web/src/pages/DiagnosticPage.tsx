import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, RotateCcw, Send } from 'lucide-react';
import { DIAGNOSTIC_QS } from '../data';
import type { AppState, ErrorEntry, PageId } from '../types/learning';
import { computeFullAnalytics } from '../utils/learningEngine';
import { QuizQuestionCard } from '../components/QuizQuestionCard';

interface DiagnosticPageProps {
  state: AppState;
  analytics: ReturnType<typeof computeFullAnalytics>;
  onSelectAnswer: (qid: string, choice: string) => void;
  onResetDiagnostic: () => void;
  onChangeAccent: (a: 'US' | 'UK') => void;
  onChangeRate: (r: number) => void;
  onLogError: (err: Omit<ErrorEntry, 'id'>) => void;
  onNavigate: (page: PageId) => void;
}

export const DiagnosticPage: React.FC<DiagnosticPageProps> = ({
  state,
  analytics,
  onSelectAnswer,
  onResetDiagnostic,
  onChangeAccent,
  onChangeRate,
  onLogError,
  onNavigate,
}) => {
  const [submitted, setSubmitted] = useState(analytics.diag.answered >= 20);
  const [skillFilter, setSkillFilter] = useState<string>('Tất cả');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    if (!timerActive) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerActive]);

  const d = analytics.diag;
  const loggedIds = new Set(state.errors.map((e) => e.questionRef.split(' ')[0]));
  const visibleQs =
    skillFilter === 'Tất cả' ? DIAGNOSTIC_QS : DIAGNOSTIC_QS.filter((q) => q.skill === skillFilter);

  const sevStyles = {
    neutral: 'border-slate-300 bg-slate-50 text-slate-800',
    red: 'border-rose-400 bg-rose-50 text-rose-950',
    yellow: 'border-amber-400 bg-amber-50 text-amber-950',
    blue: 'border-sky-400 bg-sky-50 text-sky-950',
    green: 'border-emerald-400 bg-emerald-50 text-emerald-950',
  }[d.warningSeverity];

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-800">
              BƯỚC 0 · SHEET DANH_GIA_DAU_VAO
            </span>
            <h1 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
              Bài Kiểm Tra Đánh Giá Trình Độ Đầu Vào (40 Câu — 4 Kỹ năng Tách Biệt)
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Làm nghiêm túc <strong>không tra từ điển, không đoán bừa</strong> (câu không biết cứ bỏ trống). Với D01–D10, bấm nút loa Nghe Mù trên từng câu.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTimerActive((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
            >
              <Clock className="h-4 w-4 text-sky-700" />
              <span className="font-mono">
                {String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:{String(elapsedSec % 60).padStart(2, '0')}
              </span>
              <span>/ 40:00 · {timerActive ? 'Tạm dừng' : 'Bấm giờ'}</span>
            </button>

            {!submitted ? (
              <button
                type="button"
                onClick={() => {
                  setTimerActive(false);
                  setSubmitted(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-800"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Nộp bài &amp; Chấm điểm ({d.answered}/40)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (confirm('Làm lại bài Đánh giá Đầu vào từ đầu?')) {
                    onResetDiagnostic();
                    setSubmitted(false);
                    setElapsedSec(0);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Làm lại bài</span>
              </button>
            )}
          </div>
        </div>

        {/* Result Scorecard (shown after submit OR when >=20 answers already exist) */}
        {submitted && (
          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
            <div className={`rounded-xl border p-3.5 ${sevStyles}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-extrabold">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Xếp hạng đầu vào nội bộ: {d.levelLabel}</span>
                </div>
                <div className="text-sm font-extrabold">
                  Tổng: {d.correct} / 40 ({Math.round(d.totalPct * 100)}%) · Điểm yếu nhất: {d.weakestSkill}
                </div>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed">{d.warningText}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              {(['Listening', 'Vocabulary', 'Grammar', 'Reading'] as const).map((sk) => {
                const st = d.bySkill[sk];
                const pct = Math.round(st.pct * 100);
                return (
                  <div key={sk} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span>{sk}</span>
                      <span>
                        {st.correct}/{st.total} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full transition-all ${
                          pct < 40 ? 'bg-rose-500' : pct < 70 ? 'bg-amber-500' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-1 text-[11px] font-semibold text-slate-600">
                      {st.answered === 0 ? 'Chưa làm' : pct < 40 ? 'Yếu — Ưu tiên gốc' : pct < 70 ? 'Trung bình — Cần củng cố' : 'Khá ổn'}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-teal-50 px-3.5 py-2.5 text-xs text-teal-900">
              <span>
                <CheckCircle2 className="mr-1 inline h-4 w-4 text-teal-700" />
                Kết quả đã tự động đồng bộ sang <strong>KIEM_TRA (TEST_D01)</strong>, <strong>ADAPTIVE_MILESTONE</strong> và <strong>DASHBOARD</strong>.
              </span>
              <button
                type="button"
                onClick={() => onNavigate('today')}
                className="font-bold text-teal-800 underline"
              >
                Bắt đầu học Ngày 1 ngay →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {['Tất cả', 'Listening', 'Vocabulary', 'Grammar', 'Reading'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setSkillFilter(f)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                skillFilter === f
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-slate-500">
          Đã chọn: {d.answered} / 40 câu {submitted ? '· Đang hiện giải thích chi tiết' : '· Chế độ làm bài (chỉ hiện ĐA sau khi bấm Nộp bài)'}
        </span>
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {visibleQs.map((q) => {
          const origIdx = DIAGNOSTIC_QS.findIndex((x) => x.id === q.id);
          return (
            <QuizQuestionCard
              key={q.id}
              q={q}
              index={origIdx}
              selectedChoice={state.diagnosticAnswers[q.id]?.choice}
              onSelectChoice={(c) => onSelectAnswer(q.id, c)}
              showFeedbackImmediately={submitted}
              accent={state.config.preferredAccent}
              rate={state.config.ttsRate}
              onChangeAccent={onChangeAccent}
              onChangeRate={onChangeRate}
              onLogError={onLogError}
              alreadyLoggedError={loggedIds.has(q.id)}
            />
          );
        })}
      </div>

      {!submitted && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => {
              setTimerActive(false);
              setSubmitted(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-emerald-800"
          >
            <Send className="h-4 w-4" />
            <span>Nộp bài &amp; Xem kết quả phân tích 4 kỹ năng</span>
          </button>
        </div>
      )}
    </div>
  );
};
