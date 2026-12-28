import React, { useState } from 'react';
import { BookmarkPlus, CheckCircle2, Volume2 } from 'lucide-react';
import { GRAMMAR_LESSONS } from '../data';
import type { AppState, ErrorEntry, GrammarProgressEntry, GrammarStatus } from '../types/learning';
import { addDaysIso, getTodayIso } from '../utils/learningEngine';
import { tts } from '../utils/tts';

interface GrammarPageProps {
  state: AppState;
  onUpdateGrammar: (id: string, patch: Partial<GrammarProgressEntry>) => void;
  onLogError: (err: Omit<ErrorEntry, 'id'>) => void;
  initialItemId?: string;
  initialDay?: number;
}

export const GrammarPage: React.FC<GrammarPageProps> = ({
  state,
  onUpdateGrammar,
  onLogError,
  initialItemId,
  initialDay,
}) => {
  const defaultLesson =
    (initialItemId && GRAMMAR_LESSONS.find((g) => g.id === initialItemId)) ||
    (initialDay && GRAMMAR_LESSONS.find((g) => g.day === initialDay)) ||
    GRAMMAR_LESSONS[0];

  const [selectedId, setSelectedId] = useState(defaultLesson.id);
  const [phaseFilter, setPhaseFilter] = useState('Tất cả');
  const [showAnswers, setShowAnswers] = useState<Record<string, boolean>>({});

  const lesson = GRAMMAR_LESSONS.find((g) => g.id === selectedId) || GRAMMAR_LESSONS[0];
  const prog: GrammarProgressEntry = state.grammarProgress[lesson.id] || {
    status: 'Chưa học',
    answers: {},
    scorePct: null,
  };

  const filteredList = GRAMMAR_LESSONS.filter((g) =>
    phaseFilter === 'Tất cả' ? true : g.phase.includes(phaseFilter)
  );

  const handleSelectQuizChoice = (qNum: number, choice: string) => {
    const nextAns = { ...prog.answers, [qNum]: choice };
    const total = lesson.quizItems.length;
    const answeredCount = Object.keys(nextAns).length;
    let scorePct: number | null = prog.scorePct;
    if (total > 0 && answeredCount > 0) {
      const cor = lesson.quizItems.filter((qi) => nextAns[qi.num] === qi.answer).length;
      scorePct = cor / total;
    }
    onUpdateGrammar(lesson.id, {
      answers: nextAns,
      scorePct,
      status: prog.status === 'Chưa học' ? 'Đang học' : prog.status,
    });
  };

  const doneCount = GRAMMAR_LESSONS.filter((g) => state.grammarProgress[g.id]?.status === 'Hoàn thành').length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
            Giáo trình 42 Chủ điểm Phát âm &amp; Ngữ pháp Từ Mất Gốc (NGU_PHAP)
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Đủ 17 trường sư phạm: Định nghĩa → Công thức → Vị trí → Phân tích thành phần câu → So sánh dễ nhầm → Trắc nghiệm chấm tự động.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-xl bg-teal-50 px-3 py-1.5 text-teal-900">
            Hoàn thành: {doneCount} / 42 bài
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Navigation Sidebar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:col-span-4">
          <div className="mb-2 flex flex-wrap gap-1">
            {['Tất cả', 'Giai đoạn 1', 'Giai đoạn 2', 'Giai đoạn 3', 'Giai đoạn 4'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPhaseFilter(p)}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                  phaseFilter === p ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p === 'Tất cả' ? 'Tất cả' : p.replace('Giai đoạn ', 'GĐ ')}
              </button>
            ))}
          </div>

          <div className="max-h-[620px] space-y-1.5 overflow-y-auto pr-1">
            {filteredList.map((g) => {
              const p = state.grammarProgress[g.id];
              const active = g.id === lesson.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedId(g.id)}
                  className={`flex w-full items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold">
                      <span>{g.id}</span>
                      <span className={active ? 'text-teal-300' : 'text-slate-500'}>· Ngày {g.day}</span>
                      <span className={active ? 'text-amber-300' : 'text-indigo-700'}>· {g.difficulty}</span>
                    </div>
                    <div className="mt-0.5 text-xs font-bold leading-snug">{g.title}</div>
                  </div>
                  {p?.status === 'Hoàn thành' && (
                    <CheckCircle2 className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-300' : 'text-emerald-600'}`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detailed Lesson Viewer */}
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {/* Title + Status Controls */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="rounded-lg bg-slate-900 px-2.5 py-0.5 text-white">{lesson.id}</span>
                  <span className="text-teal-800">{lesson.phase}</span>
                  <span className="rounded bg-indigo-50 px-2 py-0.5 text-indigo-800">Ngày {lesson.day} · {lesson.difficulty}</span>
                </div>
                <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">{lesson.title}</h2>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={prog.status}
                  onChange={(e) => onUpdateGrammar(lesson.id, { status: e.target.value as GrammarStatus })}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
                    prog.status === 'Hoàn thành'
                      ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                      : prog.status === 'Cần ôn lại'
                      ? 'border-rose-400 bg-rose-100 text-rose-900'
                      : 'border-amber-300 bg-amber-50 text-amber-900'
                  }`}
                >
                  {(['Chưa học', 'Đang học', 'Hoàn thành', 'Cần ôn lại'] as GrammarStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {prog.status !== 'Hoàn thành' && (
                  <button
                    type="button"
                    onClick={() => onUpdateGrammar(lesson.id, { status: 'Hoàn thành' })}
                    className="rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    ✓ Hoàn thành bài
                  </button>
                )}
              </div>
            </div>

            {/* Structured 17 Pedagogical Fields */}
            <div className="mt-4 space-y-3 text-sm leading-relaxed">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs font-bold uppercase text-slate-500">1. Định nghĩa (Bản chất ngôn ngữ)</div>
                <p className="mt-1 text-slate-800">{lesson.definition}</p>
              </div>

              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5">
                <div className="text-xs font-bold uppercase text-indigo-800">2. Công thức chuẩn</div>
                <p className="mt-1 whitespace-pre-line font-semibold text-slate-900">{lesson.formula}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3">
                  <div className="text-xs font-bold uppercase text-slate-500">3. Vị trí đứng trong câu</div>
                  <p className="mt-1 text-xs text-slate-700 leading-relaxed">{lesson.position}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <div className="text-xs font-bold uppercase text-slate-500">4. Dấu hiệu nhận biết</div>
                  <p className="mt-1 text-xs text-slate-700 leading-relaxed">{lesson.signals}</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="text-xs font-bold uppercase text-slate-500">5. Cách sử dụng chi tiết</div>
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-700 sm:text-sm">{lesson.usage}</p>
              </div>

              {/* Example + Sentence Analysis */}
              <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-teal-900">6. Ví dụ &amp; Phân tích thành phần câu (S-V-O)</span>
                  <button
                    type="button"
                    onClick={() => tts.speakText(`grmex-${lesson.id}`, lesson.exampleEn, state.config.preferredAccent, state.config.ttsRate)}
                    className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-xs font-bold text-teal-900 hover:bg-teal-100"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Nghe ví dụ</span>
                  </button>
                </div>
                <p className="mt-1.5 font-semibold text-slate-900">{lesson.exampleEn}</p>
                <p className="text-xs text-slate-600">→ {lesson.exampleVi}</p>
                <div className="mt-2 rounded-lg bg-white/80 p-2.5 text-xs text-slate-700">
                  <strong>Phân tích S-V-O:</strong> {lesson.sentenceAnalysis}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3">
                  <div className="text-xs font-bold uppercase text-rose-800">7. Lỗi thường gặp</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">{lesson.commonMistakes}</p>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                  <div className="text-xs font-bold uppercase text-amber-900">8. So sánh cấu trúc dễ nhầm</div>
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-700">{lesson.comparison}</p>
                </div>
              </div>

              {/* Interactive Sub-Quiz */}
              <div className="rounded-2xl border-2 border-slate-900 bg-white p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">9. BÀI TẬP THỰC HÀNH ({lesson.quizItems.length} câu)</h3>
                    <span className="text-xs text-slate-500">
                      Điểm bài này: {prog.scorePct !== null ? `${Math.round(prog.scorePct * 100)}%` : 'Chưa làm'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAnswers((p) => ({ ...p, [lesson.id]: !p[lesson.id] }))}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    {showAnswers[lesson.id] ? 'Ẩn giải thích' : 'Chấm & Xem giải thích'}
                  </button>
                </div>

                <div className="space-y-3">
                  {lesson.quizItems.map((qi) => {
                    const picked = prog.answers[qi.num];
                    const reveal = Boolean(showAnswers[lesson.id] || picked);
                    return (
                      <div key={qi.num} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                        <div className="mb-2 text-sm font-semibold text-slate-900">
                          Câu {qi.num}: {qi.question}
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {qi.choices.map((ch) => {
                            const isPicked = picked === ch.label;
                            const isAns = qi.answer === ch.label;
                            let cls = 'border-slate-300 bg-white text-slate-800 hover:bg-sky-50';
                            if (reveal) {
                              if (isAns) cls = 'border-emerald-500 bg-emerald-100 text-emerald-950 font-bold';
                              else if (isPicked) cls = 'border-rose-400 bg-rose-100 text-rose-900';
                            } else if (isPicked) {
                              cls = 'border-sky-600 bg-sky-100 text-sky-950 font-bold';
                            }
                            return (
                              <button
                                key={ch.label}
                                type="button"
                                onClick={() => handleSelectQuizChoice(qi.num, ch.label)}
                                className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${cls}`}
                              >
                                <span className="font-bold">({ch.label})</span>
                                <span>{ch.text}</span>
                              </button>
                            );
                          })}
                        </div>
                        {reveal && picked && picked !== qi.answer && (
                          <div className="mt-2 flex justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                const today = getTodayIso();
                                onLogError({
                                  date: today,
                                  questionRef: `${lesson.id} Q${qi.num}`,
                                  part: lesson.day <= 20 ? 'Foundation' : 'Part 5',
                                  chosen: picked,
                                  correct: qi.answer,
                                  category: 'Sai ngữ pháp',
                                  knowledge: lesson.title,
                                  explanation: lesson.explanation,
                                  fixPlan: `Ôn lại ${lesson.id}: ${lesson.title}`,
                                  reviewDate: addDaysIso(today, 3),
                                  status: 'Chưa sửa',
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-rose-700"
                            >
                              <BookmarkPlus className="h-3 w-3" /> Lưu vào Error Notebook
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {(showAnswers[lesson.id] || Object.keys(prog.answers).length === lesson.quizItems.length) && (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-slate-800">
                    <div className="font-bold text-emerald-950">Đáp án ({lesson.answer}) &amp; Giải thích chi tiết:</div>
                    <p className="mt-1 whitespace-pre-line">{lesson.explanation}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
