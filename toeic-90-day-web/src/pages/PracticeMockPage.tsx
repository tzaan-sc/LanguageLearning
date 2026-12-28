import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, FileCheck2, Play, RotateCcw, Send } from 'lucide-react';
import { QBANK_QS, TEST_QUESTIONS } from '../data';
import type { AppState, ErrorEntry, PageId } from '../types/learning';
import { computeFullAnalytics } from '../utils/learningEngine';
import { QuizQuestionCard } from '../components/QuizQuestionCard';

interface PracticeMockPageProps {
  state: AppState;
  analytics: ReturnType<typeof computeFullAnalytics>;
  onAnswerQBank: (qid: string, choice: string) => void;
  onAnswerTest: (qid: string, choice: string) => void;
  onResetTest: (testId: string) => void;
  onChangeAccent: (a: 'US' | 'UK') => void;
  onChangeRate: (r: number) => void;
  onLogError: (err: Omit<ErrorEntry, 'id'>) => void;
  onNavigate: (page: PageId) => void;
  initialTab?: string;
  initialItemId?: string;
}

export const PracticeMockPage: React.FC<PracticeMockPageProps> = ({
  state,
  analytics,
  onAnswerQBank,
  onAnswerTest,
  onResetTest,
  onChangeAccent,
  onChangeRate,
  onLogError,
  onNavigate,
  initialTab,
  initialItemId,
}) => {
  const [tab, setTab] = useState<'qbank' | 'exams'>(
    initialTab === 'exams' || (initialItemId && (initialItemId.startsWith('TEST_') || initialItemId.startsWith('MOCK_')))
      ? 'exams'
      : 'qbank'
  );
  const [qbPartFilter, setQbPartFilter] = useState('Part 5');
  const [activeExamId, setActiveExamId] = useState<string | null>(
    initialItemId && initialItemId !== 'TEST_D01' && (initialItemId.startsWith('TEST_') || initialItemId.startsWith('MOCK_'))
      ? initialItemId
      : null
  );
  const [examSubmitted, setExamSubmitted] = useState<Record<string, boolean>>({});
  const [examPartTab, setExamPartTab] = useState<string>('ALL');
  const [examRemainingSec, setExamRemainingSec] = useState<number>(0);
  const [examTimerRunning, setExamTimerRunning] = useState(false);

  useEffect(() => {
    if (!examTimerRunning || examRemainingSec <= 0) return;
    const id = setInterval(() => setExamRemainingSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [examTimerRunning, examRemainingSec]);

  const loggedIds = new Set(state.errors.map((e) => e.questionRef.split(' ')[0]));
  const visibleQb =
    qbPartFilter === 'Tất cả' ? QBANK_QS : QBANK_QS.filter((q) => q.part === qbPartFilter);

  const openExam = (testId: string) => {
    if (testId === 'TEST_D01') {
      onNavigate('diagnostic');
      return;
    }
    const meta = analytics.testsSummary.find((t) => t.id === testId)!;
    setActiveExamId(testId);
    setExamPartTab('ALL');
    setExamRemainingSec(meta.timeLimitMins * 60);
    setExamTimerRunning(meta.answered < meta.totalQuestions * 0.5);
    if (meta.answered >= meta.totalQuestions) {
      setExamSubmitted((p) => ({ ...p, [testId]: true }));
    }
  };

  const activeExamMeta = activeExamId ? analytics.testsSummary.find((t) => t.id === activeExamId) : null;
  const activeExamQs = activeExamId ? TEST_QUESTIONS.filter((q) => q.testId === activeExamId) : [];
  const isExamSubmitted = activeExamId ? Boolean(examSubmitted[activeExamId]) : false;

  const visibleExamQs =
    examPartTab === 'ALL' ? activeExamQs : activeExamQs.filter((q) => q.part === examPartTab);

  // Day 90 7-Part Diagnostic Breakdown
  const d90PartBreakdown = ['Part 1', 'Part 2', 'Part 3', 'Part 4', 'Part 5', 'Part 6', 'Part 7'].map((pt) => {
    const sub = TEST_QUESTIONS.filter((q) => q.testId === 'MOCK_D90' && q.part === pt);
    const done = sub.filter((q) => state.testAttempts[q.id]?.choice).length;
    const cor = sub.filter((q) => state.testAttempts[q.id]?.choice === q.answer).length;
    return { part: pt, skill: sub[0]?.skill || '', total: sub.length, done, cor, pct: sub.length > 0 ? cor / sub.length : 0 };
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
            Ngân hàng 140 Câu Luyện Tập &amp; 11 Bài Kiểm Tra (Gồm Full Mock 200 Câu Ngày 90)
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            100% tách riêng Listening (%) và Reading (%). Toàn bộ 200 câu Thi thử Ngày 90 không trùng lặp câu luyện tập trong Ngân hàng 140 câu.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('qbank');
              setActiveExamId(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold sm:text-sm ${
              tab === 'qbank' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            <FileCheck2 className="h-4 w-4" />
            <span>Question Bank ({analytics.qbAttempted}/140)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('exams')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold sm:text-sm ${
              tab === 'exams' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            <Award className="h-4 w-4" />
            <span>11 Mốc KT &amp; Full Mock 200Q</span>
          </button>
        </div>
      </div>

      {/* ==================== TAB 1: QUESTION BANK (140 MCQs) ==================== */}
      {tab === 'qbank' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex flex-wrap gap-1.5">
              {['Part 1', 'Part 2', 'Part 3', 'Part 4', 'Part 5', 'Part 6', 'Part 7', 'Tất cả'].map((p) => {
                const cnt = p === 'Tất cả' ? 140 : QBANK_QS.filter((q) => q.part === p).length;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setQbPartFilter(p)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      qbPartFilter === p ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {p} ({cnt})
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-bold text-emerald-800">
              Đúng: {analytics.qbCorrect} / {analytics.qbAttempted} đã làm
            </span>
          </div>

          <div className="space-y-3">
            {visibleQb.map((q, idx) => (
              <QuizQuestionCard
                key={q.id}
                q={q}
                index={idx}
                selectedChoice={state.qbankAttempts[q.id]?.choice}
                onSelectChoice={(c) => onAnswerQBank(q.id, c)}
                showFeedbackImmediately={true}
                accent={state.config.preferredAccent}
                rate={state.config.ttsRate}
                onChangeAccent={onChangeAccent}
                onChangeRate={onChangeRate}
                onLogError={onLogError}
                alreadyLoggedError={loggedIds.has(q.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: 11 CHECKPOINTS & DAY 90 MOCK 200 ==================== */}
      {tab === 'exams' && !activeExamId && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
            <strong>Lưu ý chuẩn hóa (Section 20):</strong> Hoàn thành kiểm tra định kỳ (+20 XP) và Thi thử Ngày 80/85/90 (+100 XP) được cộng một lần duy nhất (chống cộng trùng). Toàn bộ là đề tự biên soạn nội bộ, KHÔNG phải đề ETS và không tự quy đổi sang thang 5–495 chính thức.
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {analytics.testsSummary.map((t) => (
              <div
                key={t.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-sm ${
                  t.id === 'MOCK_D90' ? 'border-indigo-400 ring-1 ring-indigo-100 md:col-span-2' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">{t.id}</span>
                      <span className="text-xs font-semibold text-teal-800">Ngày mốc {t.day}</span>
                      <span className="text-xs text-slate-500">
                        {t.totalQuestions} câu · {t.timeLimitMins} phút · Mục tiêu ≥{Math.round(t.targetPct * 100)}%
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        t.status === 'Đạt'
                          ? 'bg-emerald-100 text-emerald-800'
                          : t.status === 'Chưa làm'
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900">{t.name}</h3>
                  <div className="mt-3 grid grid-cols-4 gap-2 rounded-xl bg-slate-50 p-2.5 text-center text-xs">
                    <div>
                      <div className="text-slate-500">Đã làm</div>
                      <div className="font-bold text-slate-900">
                        {t.answered}/{t.totalQuestions}
                      </div>
                    </div>
                    <div>
                      <div className="text-sky-700">Listening</div>
                      <div className="font-extrabold text-sky-900">
                        {Math.round(t.listeningPct * 100)}% ({t.listeningCorrect}/{t.listeningTotal})
                      </div>
                    </div>
                    <div>
                      <div className="text-teal-700">Reading</div>
                      <div className="font-extrabold text-teal-900">
                        {Math.round(t.readingPct * 100)}% ({t.readingCorrect}/{t.readingTotal})
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-600">Cân bằng</div>
                      <div className="font-bold text-slate-900">{t.balanceNote}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openExam(t.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{t.answered > 0 ? 'Tiếp tục / Xem chi tiết' : `Bắt đầu làm ${t.id}`}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== ACTIVE EXAM ROOM (D10..D85 OR FULL MOCK D90 200Q) ==================== */}
      {tab === 'exams' && activeExamId && activeExamMeta && (
        <div className="space-y-4">
          <div className="sticky top-14 z-20 rounded-2xl border border-slate-300 bg-white p-3.5 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setExamTimerRunning(false);
                    setActiveExamId(null);
                  }}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  ← Danh sách đề
                </button>
                <span className="font-extrabold text-slate-900">{activeExamMeta.id}</span>
                <span className="hidden sm:inline text-xs text-slate-600">
                  ({activeExamMeta.answered}/{activeExamMeta.totalQuestions} câu)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExamTimerRunning((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800"
                >
                  <Clock className="h-3.5 w-3.5 text-rose-600" />
                  <span className="font-mono">
                    {String(Math.floor(examRemainingSec / 60)).padStart(2, '0')}:
                    {String(examRemainingSec % 60).padStart(2, '0')}
                  </span>
                  <span>{examTimerRunning ? 'Dừng' : 'Chạy giờ'}</span>
                </button>

                {!isExamSubmitted ? (
                  <button
                    type="button"
                    onClick={() => {
                      setExamTimerRunning(false);
                      setExamSubmitted((p) => ({ ...p, [activeExamId]: true }));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Nộp bài &amp; Chấm điểm</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Xóa đáp án của ${activeExamId} để làm lại?`)) {
                        onResetTest(activeExamId);
                        setExamSubmitted((p) => ({ ...p, [activeExamId]: false }));
                        setExamRemainingSec(activeExamMeta.timeLimitMins * 60);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Làm lại
                  </button>
                )}
              </div>
            </div>

            {/* Part Filter inside Exam (especially useful for 200-question MOCK_D90!) */}
            <div className="mt-2.5 flex flex-wrap gap-1">
              {['ALL', ...Array.from(new Set(activeExamQs.map((q) => q.part || '')))].filter(Boolean).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setExamPartTab(p)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${
                    examPartTab === p ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {p === 'ALL' ? `Tất cả (${activeExamQs.length})` : p}
                </button>
              ))}
            </div>
          </div>

          {/* Exam Scorecard after submit */}
          {isExamSubmitted && (
            <div className="rounded-2xl border border-emerald-300 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span>Kết quả {activeExamMeta.name}</span>
                </h2>
                <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                  Tổng: {activeExamMeta.correctTotal}/{activeExamMeta.totalQuestions} ({Math.round(activeExamMeta.totalPct * 100)}%)
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-sky-50 p-3 text-center">
                  <div className="text-xs font-bold text-sky-800">LISTENING TÁCH RIÊNG</div>
                  <div className="text-2xl font-extrabold text-sky-950">{Math.round(activeExamMeta.listeningPct * 100)}%</div>
                  <div className="text-xs text-sky-700">
                    {activeExamMeta.listeningCorrect} / {activeExamMeta.listeningTotal} câu
                  </div>
                </div>
                <div className="rounded-xl bg-teal-50 p-3 text-center">
                  <div className="text-xs font-bold text-teal-800">READING TÁCH RIÊNG</div>
                  <div className="text-2xl font-extrabold text-teal-950">{Math.round(activeExamMeta.readingPct * 100)}%</div>
                  <div className="text-xs text-teal-700">
                    {activeExamMeta.readingCorrect} / {activeExamMeta.readingTotal} câu
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-center">
                  <div className="text-xs font-bold text-slate-600">ĐÁNH GIÁ MỤC TIÊU NỘI BỘ</div>
                  <div className="mt-1 text-base font-extrabold text-slate-900">{activeExamMeta.status}</div>
                  <div className="text-xs text-slate-500">{activeExamMeta.balanceNote}</div>
                </div>
              </div>

              {activeExamId === 'MOCK_D90' && (
                <div className="mt-4 overflow-x-auto">
                  <h3 className="mb-2 text-xs font-bold uppercase text-slate-600">
                    Báo cáo chẩn đoán 7 Part (MOCK_D90 — 200 Câu)
                  </h3>
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-white">
                        <th className="p-2">Part</th>
                        <th className="p-2">Kỹ năng</th>
                        <th className="p-2 text-center">Chuẩn ETS</th>
                        <th className="p-2 text-center">Số đúng</th>
                        <th className="p-2 text-center">% Chính xác</th>
                        <th className="p-2">Nhận xét (≥75% sẵn sàng)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d90PartBreakdown.map((r) => (
                        <tr key={r.part} className="border-b border-slate-100">
                          <td className="p-2 font-bold">{r.part}</td>
                          <td className="p-2">{r.skill}</td>
                          <td className="p-2 text-center">{r.total}</td>
                          <td className="p-2 text-center font-bold">{r.cor}</td>
                          <td className="p-2 text-center font-bold">{Math.round(r.pct * 100)}%</td>
                          <td className="p-2">
                            {r.done === 0
                              ? 'Chưa làm'
                              : r.pct < 0.65
                              ? 'YẾU (<65%) — Cần vá trước khi thi thật'
                              : r.pct < 0.75
                              ? 'TRUNG BÌNH (65–74%)'
                              : 'TỐT (≥75%)'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Exam Questions */}
          <div className="space-y-3">
            {visibleExamQs.map((q) => {
              const origIdx = activeExamQs.findIndex((x) => x.id === q.id);
              return (
                <QuizQuestionCard
                  key={q.id}
                  q={q}
                  index={origIdx}
                  selectedChoice={state.testAttempts[q.id]?.choice}
                  onSelectChoice={(c) => onAnswerTest(q.id, c)}
                  showFeedbackImmediately={isExamSubmitted}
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
        </div>
      )}
    </div>
  );
};
