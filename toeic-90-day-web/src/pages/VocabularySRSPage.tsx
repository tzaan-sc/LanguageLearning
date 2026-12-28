import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Eye, Layers, RefreshCw, RotateCw, Search, Volume2 } from 'lucide-react';
import { VOCAB_ITEMS } from '../data';
import type { AppState, MasteryStatus, SrsResult, VocabReviewEntry } from '../types/learning';
import { computeFullAnalytics } from '../utils/learningEngine';
import { tts } from '../utils/tts';

interface VocabularySRSPageProps {
  state: AppState;
  analytics: ReturnType<typeof computeFullAnalytics>;
  onUpdateVocab: (id: string, patch: Partial<VocabReviewEntry>) => void;
  onChangeAccent: (a: 'US' | 'UK') => void;
  initialDay?: number;
  initialTab?: string;
}

export const VocabularySRSPage: React.FC<VocabularySRSPageProps> = ({
  state,
  analytics,
  onUpdateVocab,
  onChangeAccent,
  initialDay,
  initialTab,
}) => {
  const [tab, setTab] = useState<'srs' | 'bank' | 'mastery'>(
    initialTab === 'srs' || initialTab === 'bank' || initialTab === 'mastery' ? initialTab : 'srs'
  );
  const [dayFilter, setDayFilter] = useState<string>(initialDay ? String(initialDay) : 'all');
  const [masteryFilter, setMasteryFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [queueFilter, setQueueFilter] = useState<'due' | 'relearning' | 'today'>('due');

  const byIdMeta = new Map(analytics.vocabMatrix.map((m) => [m.id, m]));

  // SRS Queue calculation
  const dueQueue = analytics.vocabMatrix.filter((m) => {
    if (queueFilter === 'relearning') return m.mastery === 'Relearning';
    if (queueFilter === 'today') return m.day === Number(dayFilter || 1);
    return (
      m.dueStatus === 'Quá hạn' ||
      m.dueStatus === 'Ôn hôm nay' ||
      m.dueStatus === 'Cần học lại ngay'
    );
  });

  const handleGradeSrs = (vid: string, res: SrsResult) => {
    const meta = byIdMeta.get(vid);
    const entry = meta?.entry || {
      learnedFirstTime: true,
      srs: ['Chưa ôn', 'Chưa ôn', 'Chưa ôn', 'Chưa ôn', 'Chưa ôn'] as VocabReviewEntry['srs'],
      notes: '',
    };
    const nextSrs = [...entry.srs] as VocabReviewEntry['srs'];
    const pendingIdx = nextSrs.findIndex((x) => x === 'Chưa ôn');
    const slot = pendingIdx >= 0 ? pendingIdx : 4;
    nextSrs[slot] = res;
    onUpdateVocab(vid, {
      learnedFirstTime: true,
      srs: nextSrs,
      lastReviewedIso: analytics.todayIso,
    });
    setRevealedIds((p) => ({ ...p, [vid]: false }));
  };

  const toggleLearnedFirst = (vid: string) => {
    const entry = state.vocabReviews[vid] || {
      learnedFirstTime: false,
      srs: ['Chưa ôn', 'Chưa ôn', 'Chưa ôn', 'Chưa ôn', 'Chưa ôn'] as VocabReviewEntry['srs'],
      notes: '',
    };
    onUpdateVocab(vid, { learnedFirstTime: !entry.learnedFirstTime });
  };

  const filteredBank = VOCAB_ITEMS.filter((v) => {
    if (dayFilter !== 'all' && v.day !== Number(dayFilter)) return false;
    const meta = byIdMeta.get(v.id);
    if (masteryFilter !== 'all' && meta?.mastery !== masteryFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        v.word.toLowerCase().includes(q) ||
        v.meaning.toLowerCase().includes(q) ||
        v.wordFamily.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const masteryBadge = (m: MasteryStatus) => {
    switch (m) {
      case 'Mastered':
        return 'bg-emerald-700 text-white';
      case 'Reviewing':
        return 'bg-teal-100 text-teal-900';
      case 'Learning':
        return 'bg-sky-100 text-sky-900';
      case 'Relearning':
        return 'bg-rose-100 text-rose-800';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & KPI Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
              Từ vựng 360 Gốc Từ (~1.200+ Word Family) &amp; Spaced Repetition D+1→D+30
            </h1>
            <p className="mt-0.5 text-xs text-slate-600">
              Không tự đẩy từ sang <strong>Mastered</strong> chỉ vì đã xem qua — chỉ đạt Mastered khi vượt mốc D+14 &amp; D+30 với kết quả "Nhớ ngay" (tối đa 1 lần quên). Mốc D+30 của Ngày 90 được bảo toàn sang Ngày 120.
            </p>
          </div>
          <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 bg-white text-xs font-bold">
            {(['US', 'UK'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => onChangeAccent(a)}
                className={`px-3 py-1.5 ${state.config.preferredAccent === a ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                {a === 'US' ? '🇺🇸 US' : '🇬🇧 UK'}
              </button>
            ))}
          </div>
        </div>

        {/* 6 Live KPIs */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-slate-50 p-2.5 text-center">
            <div className="text-[11px] font-semibold text-slate-500">Đã học / Tổng</div>
            <div className="text-base font-extrabold text-slate-900">{analytics.learnedVocabCount} / 360</div>
          </div>
          <div className="rounded-xl bg-emerald-50 p-2.5 text-center">
            <div className="text-[11px] font-semibold text-emerald-700">Mastered (Thuộc sâu)</div>
            <div className="text-base font-extrabold text-emerald-900">{analytics.masteredCount}</div>
          </div>
          <div className="rounded-xl bg-rose-50 p-2.5 text-center">
            <div className="text-[11px] font-semibold text-rose-700">Relearning (Quên)</div>
            <div className="text-base font-extrabold text-rose-900">{analytics.relearningCount}</div>
          </div>
          <div className="rounded-xl bg-amber-50 p-2.5 text-center">
            <div className="text-[11px] font-semibold text-amber-800">Đến hạn / Quá hạn</div>
            <div className="text-base font-extrabold text-amber-900">
              {analytics.dueTodaySrsCount} / {analytics.overdueSrsCount}
            </div>
          </div>
          <div className="rounded-xl bg-sky-50 p-2.5 text-center">
            <div className="text-[11px] font-semibold text-sky-700">Nhớ sau D+7</div>
            <div className="text-base font-extrabold text-sky-900">{Math.round(analytics.retentionD7 * 100)}%</div>
          </div>
          <div className="rounded-xl bg-indigo-50 p-2.5 text-center">
            <div className="text-[11px] font-semibold text-indigo-700">Nhớ sau D+30</div>
            <div className="text-base font-extrabold text-indigo-900">{Math.round(analytics.retentionD30 * 100)}%</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'srs', label: `Ôn tập Active Recall (${dueQueue.length})`, icon: RefreshCw },
          { id: 'bank', label: 'Ngân hàng 360 Gốc Từ (Word Family + Colloc)', icon: BookOpen },
          { id: 'mastery', label: 'Bảng Theo dõi Mastery & Lịch D+1..D+30', icon: Layers },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                tab === t.id ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ACTIVE RECALL FLASHCARD QUEUE */}
      {tab === 'srs' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'due', label: 'Đến hạn hôm nay & Quá hạn' },
                { id: 'relearning', label: `Cần học lại (${analytics.relearningCount})` },
                { id: 'today', label: `Theo Ngày đang chọn (${dayFilter === 'all' ? 'N1' : `N${dayFilter}`})` },
              ].map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setQueueFilter(q.id as typeof queueFilter)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    queueFilter === q.id ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500">
              Quy tắc: Che nghĩa → Nhớ nghĩa + 1 cụm → Bấm Lật thẻ → Tự chấm trung thực
            </span>
          </div>

          {dueQueue.length === 0 ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-700" />
              <h3 className="mt-2 text-base font-bold text-emerald-950">Tuyệt vời! Không còn từ tồn đọng trong bộ lọc này.</h3>
              <p className="mt-1 text-xs text-emerald-800">
                Bạn có thể sang tab <strong>Ngân hàng 360 Gốc Từ</strong> để học 4 từ mới của ngày hôm nay, hoặc chọn chế độ ôn theo Ngày.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {dueQueue.slice(0, 24).map((meta) => {
                const raw = VOCAB_ITEMS.find((x) => x.id === meta.id)!;
                const flipped = Boolean(revealedIds[raw.id]);
                return (
                  <div key={raw.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">{raw.id}</span>
                          <span className="text-xs font-semibold text-slate-500">Ngày {raw.day}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${masteryBadge(meta.mastery)}`}>
                            {meta.mastery}
                          </span>
                        </div>
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                            meta.dueStatus === 'Cần học lại ngay' || meta.dueStatus === 'Quá hạn'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {meta.dueStatus}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-slate-900">{raw.word}</span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-700">
                              {raw.pos}
                            </span>
                          </div>
                          <div className="font-ipa text-sm text-indigo-800">{raw.ipa}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => tts.speakText(`srs-${raw.id}`, raw.word, state.config.preferredAccent, state.config.ttsRate)}
                          className="rounded-xl bg-sky-700 p-2.5 text-white hover:bg-sky-800"
                          title="Nghe phát âm"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      {!flipped ? (
                        <button
                          type="button"
                          onClick={() => setRevealedIds((p) => ({ ...p, [raw.id]: true }))}
                          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3 text-xs font-bold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="h-4 w-4" />
                          <span>Lật mặt sau để kiểm tra Nghĩa, Word Family &amp; Ví dụ</span>
                        </button>
                      ) : (
                        <div className="mt-3 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                          <div className="text-sm font-bold text-slate-900">{raw.meaning}</div>
                          <div>
                            <strong>Word Family:</strong> {raw.wordFamily}
                          </div>
                          <div>
                            <strong>Collocations:</strong> {raw.collocations}
                          </div>
                          <div className="flex items-start justify-between gap-2 pt-1">
                            <div>
                              <strong>Ví dụ:</strong> <em>{raw.exampleEn}</em> — {raw.exampleVi}
                            </div>
                            <button
                              type="button"
                              onClick={() => tts.speakText(`srsex-${raw.id}`, raw.exampleEn, state.config.preferredAccent, state.config.ttsRate)}
                              className="shrink-0 rounded bg-white p-1 text-sky-700 border border-slate-200"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Self Grade Buttons */}
                    <div className="mt-3 border-t border-slate-100 pt-2.5">
                      <div className="mb-1.5 text-[11px] font-semibold text-slate-500">
                        Chấm kết quả lần ôn tiếp theo (Mốc D+1 · D+3 · D+7 · D+14 · D+30):
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleGradeSrs(raw.id, 'Nhớ ngay')}
                          className="rounded-lg bg-emerald-600 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          Nhớ ngay
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGradeSrs(raw.id, 'Nhớ sau gợi ý')}
                          className="rounded-lg bg-amber-400 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-500"
                        >
                          Sau gợi ý
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGradeSrs(raw.id, 'Không nhớ')}
                          className="rounded-lg bg-rose-600 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                        >
                          Không nhớ
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FULL 360 WORD BANK */}
      {tab === 'bank' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <select
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
            >
              <option value="all">Tất cả 90 ngày (360 từ)</option>
              {Array.from({ length: 90 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={String(d)}>
                  Ngày {d} (4 gốc từ)
                </option>
              ))}
            </select>
            <select
              value={masteryFilter}
              onChange={(e) => setMasteryFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
            >
              <option value="all">Mọi trạng thái Mastery</option>
              <option value="New">New (Chưa học)</option>
              <option value="Learning">Learning (Đang học)</option>
              <option value="Reviewing">Reviewing (Đang ôn)</option>
              <option value="Mastered">Mastered (Thuộc sâu)</option>
              <option value="Relearning">Relearning (Cần học lại)</option>
            </select>
            <div className="relative min-w-[200px] flex-1">
              <Search className="absolute left-2.5 top-2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm từ tiếng Anh, nghĩa Việt, Word Family..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-8 pr-3 text-xs"
              />
            </div>
            <span className="text-xs font-semibold text-slate-500">Hiện {filteredBank.length} từ</span>
          </div>

          <div className="space-y-3">
            {filteredBank.slice(0, 60).map((v) => {
              const meta = byIdMeta.get(v.id)!;
              const learned = meta.entry.learnedFirstTime;
              return (
                <div key={v.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">{v.id}</span>
                        <span className="text-xs font-semibold text-teal-800">Ngày {v.day} · {v.topic}</span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{v.priority}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${masteryBadge(meta.mastery)}`}>
                          {meta.mastery}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                        <span className="text-xl font-extrabold text-slate-900">{v.word}</span>
                        <span className="rounded border border-slate-300 px-1.5 py-0.5 text-xs font-bold text-slate-700">{v.pos}</span>
                        <span className="font-ipa text-sm font-semibold text-indigo-800">{v.ipa}</span>
                        <span className="text-sm font-bold text-emerald-800">— {v.meaning}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => tts.speakText(`voc-${v.id}`, v.word, state.config.preferredAccent, state.config.ttsRate)}
                        className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Nghe từ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleLearnedFirst(v.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          learned
                            ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                            : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{learned ? 'Đã học lần đầu' : 'Đánh dấu Đã học'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2.5 text-xs leading-relaxed text-slate-700 lg:grid-cols-2">
                    <div className="space-y-1.5">
                      <div>
                        <strong className="text-slate-900">Word Family (giải thích từng dạng):</strong> {v.wordFamily}
                      </div>
                      <div>
                        <strong className="text-slate-900">Collocations (cụm từ TOEIC):</strong> {v.collocations}
                      </div>
                      {(v.synonyms || v.antonyms) && (
                        <div>
                          {v.synonyms && (
                            <span>
                              <strong className="text-slate-900">Đồng nghĩa:</strong> {v.synonyms}{' '}
                            </span>
                          )}
                          {v.antonyms && (
                            <span>
                              · <strong className="text-slate-900">Trái nghĩa:</strong> {v.antonyms}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1.5 rounded-xl bg-slate-50 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <strong className="text-slate-900">Ví dụ:</strong> <em>{v.exampleEn}</em>
                          <div className="text-slate-600">→ {v.exampleVi}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => tts.speakText(`vocex-${v.id}`, v.exampleEn, state.config.preferredAccent, state.config.ttsRate)}
                          className="shrink-0 rounded-lg border border-slate-200 bg-white p-1.5 text-sky-700 hover:bg-sky-50"
                          title="Nghe câu ví dụ"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div>
                        <strong className="text-slate-900">Ngữ cảnh TOEIC:</strong> {v.toeicContext}
                      </div>
                      {v.usageNotes && (
                        <div>
                          <strong className="text-indigo-800">Lưu ý dùng từ:</strong> {v.usageNotes}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-1 pt-1 text-[11px] font-semibold text-slate-600">
                        <RotateCw className="h-3 w-3" />
                        <span>Lịch ôn:</span>
                        <span>D+1 ({meta.dueDates[0]})</span> ·
                        <span>D+3 ({meta.dueDates[1]})</span> ·
                        <span>D+7 ({meta.dueDates[2]})</span> ·
                        <span>D+14 ({meta.dueDates[3]})</span> ·
                        <span className="text-teal-800">D+30 ({meta.dueDates[4]})</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            {filteredBank.length > 60 && (
              <div className="rounded-xl bg-slate-100 p-3 text-center text-xs text-slate-600">
                Đang hiển thị 60 / {filteredBank.length} từ. Hãy lọc theo <strong>Ngày</strong> hoặc gõ từ khóa tìm kiếm để xem nhanh từng từ!
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SRS & MASTERY SCHEDULE TABLE */}
      {tab === 'mastery' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Bảng Theo Dõi 5 Mốc Spaced Repetition (D+1, D+3, D+7, D+14, D+30 — Ngày 90 D+30 = {analytics.vocabMatrix[359]?.dueDates[4]})
            </h2>
            <select
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
            >
              <option value="all">Xem 60 từ đầu (hoặc chọn Ngày)</option>
              {Array.from({ length: 90 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={String(d)}>
                  Ngày {d}
                </option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="p-2">Mã</th>
                  <th className="p-2">Từ</th>
                  <th className="p-2 text-center">Ngày học</th>
                  <th className="p-2 text-center">D+1</th>
                  <th className="p-2 text-center">D+3</th>
                  <th className="p-2 text-center">D+7</th>
                  <th className="p-2 text-center">D+14</th>
                  <th className="p-2 text-center">D+30</th>
                  <th className="p-2 text-center">Trạng thái lịch</th>
                  <th className="p-2 text-center">Mastery</th>
                </tr>
              </thead>
              <tbody>
                {(dayFilter === 'all'
                  ? analytics.vocabMatrix.slice(0, 60)
                  : analytics.vocabMatrix.filter((x) => x.day === Number(dayFilter))
                ).map((m, idx) => (
                  <tr key={m.id} className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                    <td className="border border-slate-200 p-2 font-bold">{m.id}</td>
                    <td className="border border-slate-200 p-2 font-bold text-slate-900">{m.word}</td>
                    <td className="border border-slate-200 p-2 text-center font-mono">N{m.day} ({m.learnDate})</td>
                    {[0, 1, 2, 3, 4].map((slot) => (
                      <td key={slot} className="border border-slate-200 p-1.5 text-center">
                        <div className="text-[10px] text-slate-400">{m.dueDates[slot].slice(5)}</div>
                        <select
                          value={m.entry.srs[slot]}
                          onChange={(e) => {
                            const nextSrs = [...m.entry.srs] as VocabReviewEntry['srs'];
                            nextSrs[slot] = e.target.value as SrsResult;
                            onUpdateVocab(m.id, {
                              learnedFirstTime: true,
                              srs: nextSrs,
                              lastReviewedIso: analytics.todayIso,
                            });
                          }}
                          className="mt-0.5 rounded border border-slate-300 bg-white px-1 py-0.5 text-[11px]"
                        >
                          {(['Chưa ôn', 'Nhớ ngay', 'Nhớ sau gợi ý', 'Không nhớ'] as SrsResult[]).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                    ))}
                    <td className="border border-slate-200 p-2 text-center font-semibold">{m.dueStatus}</td>
                    <td className="border border-slate-200 p-2 text-center">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${masteryBadge(m.mastery)}`}>
                        {m.mastery}
                      </span>
                    </td>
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
