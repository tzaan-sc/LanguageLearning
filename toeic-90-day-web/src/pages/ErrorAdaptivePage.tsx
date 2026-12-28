import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import type {
  AppState,
  ErrorCategory,
  ErrorEntry,
  ErrorFixStatus,
  PageId,
  PartName,
} from '../types/learning';
import {
  ERROR_CATEGORIES,
  PARTS_LIST,
  addDaysIso,
  computeFullAnalytics,
  getTodayIso,
} from '../utils/learningEngine';

interface ErrorAdaptivePageProps {
  state: AppState;
  analytics: ReturnType<typeof computeFullAnalytics>;
  onAddError: (err: Omit<ErrorEntry, 'id'>) => void;
  onUpdateError: (id: string, patch: Partial<ErrorEntry>) => void;
  onDeleteError: (id: string) => void;
  onNavigate: (page: PageId, ctx?: { tab?: string; itemId?: string }) => void;
}

export const ErrorAdaptivePage: React.FC<ErrorAdaptivePageProps> = ({
  state,
  analytics,
  onAddError,
  onUpdateError,
  onDeleteError,
  onNavigate,
}) => {
  const [tab, setTab] = useState<'errors' | 'adaptive' | 'milestones'>('errors');
  const [showAddForm, setShowAddForm] = useState(false);

  const [questionRef, setQuestionRef] = useState('');
  const [part, setPart] = useState<PartName>('Part 5');
  const [chosen, setChosen] = useState('A');
  const [correct, setCorrect] = useState('B');
  const [category, setCategory] = useState<ErrorCategory>('Sai từ loại');
  const [knowledge, setKnowledge] = useState('');
  const [explanation, setExplanation] = useState('');
  const [fixPlan, setFixPlan] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionRef.trim()) return;
    const today = getTodayIso();
    onAddError({
      date: today,
      questionRef: questionRef.trim(),
      part,
      chosen,
      correct,
      category,
      knowledge: knowledge.trim() || 'Ngữ pháp / Từ vựng',
      explanation: explanation.trim() || 'Xem lại giải thích chi tiết của câu.',
      fixPlan: fixPlan.trim() || 'Làm lại câu tương tự sau 3 ngày.',
      reviewDate: addDaysIso(today, 3),
      status: 'Chưa sửa',
    });
    setQuestionRef('');
    setKnowledge('');
    setExplanation('');
    setFixPlan('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
            Sổ Phân Tích Lỗi Sai (ERROR_NOTEBOOK) &amp; Hệ thống Adaptive Learning
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Mỗi lỗi ghi vào tự động đặt lịch ôn lại +3 ngày, phân loại 9 nguyên nhân và tự động kích hoạt quy tắc đề xuất ôn tập có căn cứ.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'errors', label: `Sổ Lỗi Sai (${state.errors.length})` },
            { id: 'adaptive', label: `12 Quy tắc Adaptive (${analytics.activeAdaptiveCount} báo động)` },
            { id: 'milestones', label: '7 Cột mốc Kiểm định' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                tab === t.id ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ==================== TAB 1: ERROR NOTEBOOK ==================== */}
      {tab === 'errors' && (
        <div className="space-y-4">
          {/* Analytics Cards */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
              <h2 className="mb-2.5 text-sm font-bold text-slate-900">Thống kê 9 Nhóm Nguyên Nhân Sai</h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {analytics.errByCategory.map((e) => (
                  <div
                    key={e.category}
                    className={`rounded-xl border p-2.5 text-xs ${
                      e.count >= 3 ? 'border-rose-300 bg-rose-50' : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="font-bold text-slate-900">{e.category}</div>
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="text-lg font-extrabold text-slate-900">{e.count}</span>
                      <span className="text-[11px] font-semibold text-slate-600">{Math.round(e.share * 100)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div>
                <h2 className="mb-2.5 text-sm font-bold text-slate-900">Hiệu quả Sửa Lỗi</h2>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <span>Tổng lỗi đã ghi nhận:</span>
                    <strong className="text-slate-900">{state.errors.length} lỗi</strong>
                  </div>
                  <div className="flex justify-between rounded-lg bg-emerald-50 px-3 py-2 text-emerald-900">
                    <span>Tỷ lệ sửa lỗi thành công:</span>
                    <strong>{Math.round(analytics.errFixRate * 100)}%</strong>
                  </div>
                  <div className="flex justify-between rounded-lg bg-amber-50 px-3 py-2 text-amber-900">
                    <span>Số lỗi lặp lại:</span>
                    <strong>{state.errors.filter((x) => x.status === 'Lặp lại').length} lỗi</strong>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                <span>{showAddForm ? 'Đóng biểu mẫu' : 'Ghi thêm lỗi sai mới'}</span>
              </button>
            </div>
          </div>

          {showAddForm && (
            <form onSubmit={handleSubmit} className="rounded-2xl border border-amber-300 bg-amber-50/60 p-4 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-slate-900">Thêm Lỗi Sai Vào Error Notebook</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  required
                  placeholder="Mã câu / Nguồn (VD: QBK081)"
                  value={questionRef}
                  onChange={(e) => setQuestionRef(e.target.value)}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
                />
                <select
                  value={part}
                  onChange={(e) => setPart(e.target.value as PartName)}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
                >
                  {PARTS_LIST.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ErrorCategory)}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
                >
                  {ERROR_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    placeholder="Chọn"
                    value={chosen}
                    onChange={(e) => setChosen(e.target.value)}
                    className="w-1/2 rounded-lg border border-amber-300 bg-white px-2 py-1.5 text-center text-xs"
                  />
                  <input
                    placeholder="Đúng"
                    value={correct}
                    onChange={(e) => setCorrect(e.target.value)}
                    className="w-1/2 rounded-lg border border-amber-300 bg-white px-2 py-1.5 text-center text-xs"
                  />
                </div>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  placeholder="Kiến thức liên quan (VD: Hậu tố danh từ)"
                  value={knowledge}
                  onChange={(e) => setKnowledge(e.target.value)}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  placeholder="Giải thích bản chất vì sao sai"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  placeholder="Cách khắc phục lần sau"
                  value={fixPlan}
                  onChange={(e) => setFixPlan(e.target.value)}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
                />
              </div>
              <div className="mt-3 flex justify-end">
                <button type="submit" className="rounded-xl bg-emerald-700 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-800">
                  Lưu vào Sổ Lỗi
                </button>
              </div>
            </form>
          )}

          {/* Error Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            {state.errors.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                Chưa có lỗi nào được ghi nhận. Khi làm sai ở Đánh giá Đầu vào, Ngữ pháp, Question Bank hoặc Thi thử, bấm <strong>"Lưu vào Error Notebook"</strong> để tự động chép vào đây!
              </div>
            ) : (
              <div className="space-y-2.5">
                {state.errors.map((err) => (
                  <div key={err.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-900 px-2 py-0.5 font-bold text-white">{err.id}</span>
                        <span className="font-bold text-slate-900">{err.questionRef}</span>
                        <span className="rounded bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-800">{err.part}</span>
                        <span className="rounded bg-rose-100 px-2 py-0.5 font-bold text-rose-800">{err.category}</span>
                        <span className="text-slate-500">
                          Chọn <strong>{err.chosen}</strong> / Đúng <strong className="text-emerald-700">{err.correct}</strong> · Ôn lại: {err.reviewDate}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={err.status}
                          onChange={(e) => onUpdateError(err.id, { status: e.target.value as ErrorFixStatus })}
                          className={`rounded-lg border px-2 py-1 text-xs font-bold ${
                            err.status === 'Đã khắc phục'
                              ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                              : err.status === 'Lặp lại'
                              ? 'border-rose-400 bg-rose-100 text-rose-900'
                              : 'border-amber-300 bg-white text-slate-800'
                          }`}
                        >
                          {(['Chưa sửa', 'Đang ôn lại', 'Đã khắc phục', 'Lặp lại'] as ErrorFixStatus[]).map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => onDeleteError(err.id)}
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Xóa dòng này"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <strong>Giải thích:</strong> {err.explanation}
                      </div>
                      <div>
                        <strong>Khắc phục:</strong> {err.fixPlan}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: 12 ADAPTIVE LEARNING RULES ==================== */}
      {tab === 'adaptive' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-950">
            <strong>Cơ chế Adaptive Learning (Section 29):</strong> Hệ thống KHÔNG ép học theo lịch cố định nếu phát hiện lỗ hổng nền tảng. Các ngưỡng 70%, 75%, 15% và 10 từ Relearning là quy tắc quản lý nội bộ — KHÔNG phải chuẩn ETS.
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {analytics.adaptiveRules.map((r) => {
              const active = r.status === 'KÍCH HOẠT';
              return (
                <div
                  key={r.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 shadow-sm ${
                    active ? 'border-rose-400 bg-rose-50/70' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">{r.id}</span>
                        <span className="font-bold text-slate-900">{r.area}</span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          active
                            ? 'bg-rose-600 text-white'
                            : r.status === 'ỔN ĐỊNH'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {active ? <ShieldAlert className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                        {r.status}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-4 text-xs text-slate-600">
                      <span>
                        Giá trị hiện tại: <strong className="text-slate-900">{r.valueDisplay}</strong>
                      </span>
                      <span>
                        Ngưỡng kích hoạt: <strong>{r.threshold}</strong>
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-700">
                      <strong>Nguyên nhân:</strong> {r.reason}
                    </p>
                    <p className="mt-1 text-xs font-medium text-slate-900">
                      <strong>Đề xuất hành động:</strong> {r.action}
                    </p>
                  </div>

                  <div className="mt-3 flex justify-end border-t border-black/5 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(r.targetPage)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      <span>Mở khu vực xử lý</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: 7 MILESTONE GATES ==================== */}
      {tab === 'milestones' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-slate-900">
            7 Cột Mốc Kiểm Định Năng Lực Thực Chất (Không đánh giá chỉ bằng số ngày đã qua)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="p-2.5">Mốc</th>
                  <th className="p-2.5">Mục tiêu năng lực</th>
                  <th className="p-2.5">Điều kiện đạt (Nội bộ)</th>
                  <th className="p-2.5 text-center">Listening</th>
                  <th className="p-2.5 text-center">Reading</th>
                  <th className="p-2.5 text-center">Trạng thái</th>
                  <th className="p-2.5">Kế hoạch củng cố nếu chưa đạt</th>
                </tr>
              </thead>
              <tbody>
                {analytics.milestones.map((m, idx) => (
                  <tr key={m.day} className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                    <td className="border border-slate-200 p-2.5 font-extrabold text-slate-900">
                      {m.day}
                      <div className="font-normal text-teal-800">{m.testId}</div>
                    </td>
                    <td className="border border-slate-200 p-2.5">{m.obj}</td>
                    <td className="border border-slate-200 p-2.5 font-semibold">{m.cond}</td>
                    <td className="border border-slate-200 p-2.5 text-center font-bold">
                      {m.result.answered === 0 ? '—' : `${Math.round(m.result.listeningPct * 100)}%`}
                    </td>
                    <td className="border border-slate-200 p-2.5 text-center font-bold">
                      {m.result.answered === 0 ? '—' : `${Math.round(m.result.readingPct * 100)}%`}
                    </td>
                    <td className="border border-slate-200 p-2.5 text-center">
                      {m.result.answered === 0 ? (
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">Chưa kiểm tra</span>
                      ) : m.passed ? (
                        <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">ĐẠT MỐC</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-2 py-0.5 font-bold text-rose-800">
                          <AlertCircle className="h-3 w-3" /> Củng cố
                        </span>
                      )}
                    </td>
                    <td className="border border-slate-200 p-2.5 text-slate-700">{m.plan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
