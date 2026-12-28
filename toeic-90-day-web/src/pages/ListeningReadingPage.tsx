import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Headphones,
  Volume2,
} from 'lucide-react';
import { LISTENING_LESSONS, READING_LESSONS } from '../data';
import type {
  AppState,
  ListeningProgressEntry,
  ReadingProgressEntry,
  ReadingStatus,
} from '../types/learning';
import { AudioPlayerBox } from '../components/AudioPlayerBox';
import { tts } from '../utils/tts';

interface ListeningReadingPageProps {
  state: AppState;
  onUpdateListening: (id: string, patch: Partial<ListeningProgressEntry>) => void;
  onUpdateReading: (id: string, patch: Partial<ReadingProgressEntry>) => void;
  onChangeAccent: (a: 'US' | 'UK') => void;
  onChangeRate: (r: number) => void;
  initialTab?: string;
  initialItemId?: string;
}

const LISTENING_ERRORS = [
  'Không có lỗi',
  'Không biết từ',
  'Không nhận ra âm',
  'Không hiểu ngữ pháp',
  'Không theo kịp tốc độ',
  'Bị Distractors đánh lừa',
  'Không nhận ra Paraphrasing',
];

export const ListeningReadingPage: React.FC<ListeningReadingPageProps> = ({
  state,
  onUpdateListening,
  onUpdateReading,
  onChangeAccent,
  onChangeRate,
  initialTab,
  initialItemId,
}) => {
  const [tab, setTab] = useState<'listening' | 'reading'>(
    initialTab === 'reading' || initialItemId?.startsWith('RDG') ? 'reading' : 'listening'
  );
  const [selLisId, setSelLisId] = useState(
    (initialItemId?.startsWith('LIS') && initialItemId) || LISTENING_LESSONS[0].id
  );
  const [selRdgId, setSelRdgId] = useState(
    (initialItemId?.startsWith('RDG') && initialItemId) || READING_LESSONS[0].id
  );
  const [showTranscript, setShowTranscript] = useState<Record<string, boolean>>({});
  const [showRdgEvidence, setShowRdgEvidence] = useState<Record<string, boolean>>({});

  const lis = LISTENING_LESSONS.find((l) => l.id === selLisId) || LISTENING_LESSONS[0];
  const lisProg: ListeningProgressEntry = state.listeningProgress[lis.id] || {
    steps: [false, false, false, false],
    answers: {},
    scorePct: null,
    errorType: 'Không có lỗi',
    dictationNotes: '',
  };

  const rdg = READING_LESSONS.find((r) => r.id === selRdgId) || READING_LESSONS[0];
  const rdgProg: ReadingProgressEntry = state.readingProgress[rdg.id] || {
    status: 'Chưa làm',
    actualMinutes: null,
    answers: {},
    scorePct: null,
  };

  const toggleLisStep = (idx: number) => {
    const next = [...lisProg.steps] as ListeningProgressEntry['steps'];
    next[idx] = !next[idx];
    onUpdateListening(lis.id, { steps: next });
  };

  const handleLisQuizPick = (qNum: number, choice: string) => {
    const nextAns = { ...lisProg.answers, [qNum]: choice };
    const total = lis.quizItems.length;
    const cor = lis.quizItems.filter((q) => nextAns[q.num] === q.answer).length;
    onUpdateListening(lis.id, {
      answers: nextAns,
      scorePct: total > 0 ? cor / total : null,
    });
  };

  const handleRdgQuizPick = (qNum: number, choice: string) => {
    const nextAns = { ...rdgProg.answers, [qNum]: choice };
    const total = rdg.quizItems.length;
    const cor = rdg.quizItems.filter((q) => nextAns[q.num] === q.answer).length;
    onUpdateReading(rdg.id, {
      answers: nextAns,
      scorePct: total > 0 ? cor / total : null,
      status: rdgProg.status === 'Chưa làm' ? 'Đang thực hiện' : rdgProg.status,
    });
  };

  const lisTextToSpeak =
    lis.part === 'Part 1'
      ? lis.transcript
          .split('\n')
          .filter((ln) => /^\([A-D]\)/.test(ln.trim()))
          .join('\n')
      : lis.transcript;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
            Phòng Luyện Nghe 4 Bước (36 Bài) &amp; Đọc Hiểu Tăng Dần (30 Bài)
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Đồng bộ sheet <strong>LUYEN_NGHE</strong> &amp; <strong>LUYEN_DOC</strong>. Minh bạch nguồn audio: TTS tích hợp từ Transcript + Link nguồn thật ETS / BBC / British Council / VOA.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('listening')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${
              tab === 'listening' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            <Headphones className="h-4 w-4" />
            <span>Listening ({LISTENING_LESSONS.length} bài)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('reading')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${
              tab === 'reading' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Reading ({READING_LESSONS.length} bài)</span>
          </button>
        </div>
      </div>

      {/* ==================== TAB 1: LISTENING STUDIO ==================== */}
      {tab === 'listening' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Sidebar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:col-span-4">
            <div className="max-h-[650px] space-y-1.5 overflow-y-auto pr-1">
              {LISTENING_LESSONS.map((l) => {
                const p = state.listeningProgress[l.id];
                const all4 = p && p.steps.every(Boolean);
                const active = l.id === lis.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setSelLisId(l.id)}
                    className={`flex w-full items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        <span>{l.id}</span>
                        <span className={active ? 'text-cyan-300' : 'text-cyan-800'}>· {l.part}</span>
                        <span className={active ? 'text-slate-300' : 'text-slate-500'}>· Ngày {l.day}</span>
                      </div>
                      <div className="mt-0.5 text-xs font-bold leading-snug">{l.topic}</div>
                    </div>
                    {all4 && <CheckCircle2 className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-300' : 'text-emerald-600'}`} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Listening Stage */}
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="rounded bg-slate-900 px-2.5 py-0.5 text-white">{lis.id}</span>
                    <span className="rounded bg-cyan-50 px-2 py-0.5 text-cyan-800">{lis.part}</span>
                    <span className="text-slate-500">Ngày {lis.day} · {lis.level} · {lis.mins}p</span>
                  </div>
                  <h2 className="mt-1 text-lg font-extrabold text-slate-900">{lis.topic}</h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    <strong>Mục tiêu:</strong> {lis.goal}
                  </p>
                </div>

                <a
                  href={lis.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <span>Audio thật bổ trợ</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Audio Player */}
              <div className="mt-4 space-y-2">
                <AudioPlayerBox
                  playId={`lis-${lis.id}`}
                  textToSpeak={lisTextToSpeak}
                  accent={state.config.preferredAccent}
                  rate={state.config.ttsRate}
                  onChangeAccent={onChangeAccent}
                  onChangeRate={onChangeRate}
                  label="Phát Audio Bài Nghe (TTS)"
                />
                <div className="text-[11px] text-slate-500">
                  Minh bạch: <em>{lis.audioType}</em>
                </div>
              </div>

              {/* 4-Step Interactive Checklist */}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  'B1: Nghe tổng quát (không chữ)',
                  'B2: Nghe bắt từ khóa',
                  'B3: Soi Transcript & nối âm',
                  'B4: Shadowing nhại to',
                ].map((lbl, i) => {
                  const done = lisProg.steps[i];
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => toggleLisStep(i)}
                      className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${
                        done
                          ? 'border-emerald-400 bg-emerald-100 text-emerald-950'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <CheckCircle2 className={`h-4 w-4 shrink-0 ${done ? 'text-emerald-700' : 'text-slate-300'}`} />
                      <span>{lbl}</span>
                    </button>
                  );
                })}
              </div>

              {/* Part 1 Photo Scene if any */}
              {lis.photoDesc && (
                <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-sm text-slate-800">
                  <strong className="block text-xs uppercase text-indigo-800">Mô tả bối cảnh ảnh (Part 1):</strong>
                  {lis.photoDesc}
                </div>
              )}

              {/* Questions Interactive Block */}
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900">Câu hỏi kiểm tra nghe hiểu</h3>
                  <span className="text-xs font-bold text-teal-800">
                    Điểm: {lisProg.scorePct !== null ? `${Math.round(lisProg.scorePct * 100)}%` : 'Chưa làm'}
                  </span>
                </div>

                {lis.quizItems.map((qi) => {
                  const picked = lisProg.answers[qi.num];
                  const reveal = Boolean(picked || showTranscript[lis.id]);
                  const blindOpts = qi.hideChoicesUntilReveal && !reveal;
                  return (
                    <div key={qi.num} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <div className="mb-2 text-sm font-semibold text-slate-900">{qi.question}</div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {qi.choices.map((ch) => {
                          const isPicked = picked === ch.label;
                          const isAns = qi.answer === ch.label;
                          let cls = 'border-slate-300 bg-white text-slate-800 hover:bg-sky-50';
                          if (reveal && picked) {
                            if (isAns) cls = 'border-emerald-500 bg-emerald-100 text-emerald-950 font-bold';
                            else if (isPicked) cls = 'border-rose-400 bg-rose-100 text-rose-900';
                          } else if (isPicked) {
                            cls = 'border-sky-600 bg-sky-100 text-sky-950 font-bold';
                          }
                          return (
                            <button
                              key={ch.label}
                              type="button"
                              onClick={() => handleLisQuizPick(qi.num, ch.label)}
                              className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${cls}`}
                            >
                              <span className="font-bold">({ch.label})</span>
                              <span>
                                {blindOpts ? (
                                  <span className="italic text-slate-400">Nghe qua Audio TTS rồi chọn</span>
                                ) : (
                                  ch.text
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dictation Scratchpad */}
              <div className="mt-4">
                <label className="block text-xs font-bold text-slate-700">
                  Giấy nháp Chép chính tả (Dictation) / Ghi chú từ nghe không ra:
                  <textarea
                    rows={2}
                    value={lisProg.dictationNotes}
                    onChange={(e) => onUpdateListening(lis.id, { dictationNotes: e.target.value })}
                    placeholder="Nghe được gì cứ gõ nhanh vào đây trước khi mở Transcript để kiểm tra..."
                    className="mt-1 w-full rounded-xl border border-amber-300 bg-amber-50/40 p-2.5 text-xs text-slate-900"
                  />
                </label>
              </div>

              {/* Transcript & Shadowing Reveal */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong className="text-xs uppercase text-slate-800">Bước 3 &amp; 4: Transcript + Giải thích Bẫy</strong>
                    <div className="text-xs text-slate-500">Từ khóa: {lis.keywords}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTranscript((p) => ({ ...p, [lis.id]: !p[lis.id] }))}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    {showTranscript[lis.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showTranscript[lis.id] ? 'Ẩn Transcript & ĐA' : 'Mở Transcript & Đáp án'}</span>
                  </button>
                </div>

                {showTranscript[lis.id] && (
                  <div className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-xs leading-relaxed">
                    <div className="space-y-1 rounded-lg bg-white p-3">
                      <div className="font-bold text-slate-900">Transcript đầy đủ (bấm từng câu để luyện Shadowing):</div>
                      {lis.transcript.split('\n').map((ln, idx) => {
                        const cleanSpeak = ln.replace(/^Q\d+:\s*/, '').replace(/^\[[^\]]+\]/, '').trim();
                        return (
                          <div key={idx} className="flex items-start justify-between gap-2 border-b border-slate-100 py-1 last:border-0">
                            <span className="text-slate-800">{ln}</span>
                            {cleanSpeak && !ln.startsWith('[Mô tả') && !ln.startsWith('[Audio') && (
                              <button
                                type="button"
                                onClick={() => tts.speakText(`shad-${lis.id}-${idx}`, cleanSpeak, state.config.preferredAccent, state.config.ttsRate)}
                                className="shrink-0 rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[11px] font-bold text-sky-800 hover:bg-sky-100"
                              >
                                <Volume2 className="inline h-3 w-3" /> Đọc câu
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="rounded-lg bg-emerald-50 p-3 text-slate-800">
                      <strong>Đáp án ({lis.answer}) &amp; Giải thích:</strong>
                      <p className="mt-1 whitespace-pre-line">{lis.explanation}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Listening Error Classifier */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs">
                <strong className="text-amber-950">Phân loại nguyên nhân lỗi nghe (để Adaptive Learning gợi ý đúng):</strong>
                <select
                  value={lisProg.errorType}
                  onChange={(e) => onUpdateListening(lis.id, { errorType: e.target.value })}
                  className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-slate-800"
                >
                  {LISTENING_ERRORS.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: READING STUDIO ==================== */}
      {tab === 'reading' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Sidebar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:col-span-4">
            <div className="max-h-[650px] space-y-1.5 overflow-y-auto pr-1">
              {READING_LESSONS.map((r) => {
                const p = state.readingProgress[r.id];
                const done = p?.status === 'Hoàn thành';
                const active = r.id === rdg.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelRdgId(r.id)}
                    className={`flex w-full items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        <span>{r.id}</span>
                        <span className={active ? 'text-teal-300' : 'text-teal-800'}>· {r.part}</span>
                        <span className={active ? 'text-slate-300' : 'text-slate-500'}>· Ngày {r.day}</span>
                      </div>
                      <div className="mt-0.5 text-xs font-bold leading-snug">{r.topic}</div>
                    </div>
                    {done && <CheckCircle2 className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-300' : 'text-emerald-600'}`} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reading Split View */}
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="rounded bg-slate-900 px-2.5 py-0.5 text-white">{rdg.id}</span>
                    <span className="rounded bg-teal-50 px-2 py-0.5 text-teal-800">{rdg.part}</span>
                    <span className="text-slate-500">
                      Ngày {rdg.day} · {rdg.difficulty} · Mục tiêu: {rdg.targetMins}p
                    </span>
                  </div>
                  <h2 className="mt-1 text-lg font-extrabold text-slate-900">{rdg.topic}</h2>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={rdgProg.status}
                    onChange={(e) => onUpdateReading(rdg.id, { status: e.target.value as ReadingStatus })}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                  >
                    {(['Chưa làm', 'Đang thực hiện', 'Hoàn thành', 'Cần làm lại'] as ReadingStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {rdgProg.status !== 'Hoàn thành' && (
                    <button
                      type="button"
                      onClick={() => onUpdateReading(rdg.id, { status: 'Hoàn thành' })}
                      className="rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      ✓ Hoàn thành
                    </button>
                  )}
                </div>
              </div>

              {/* Passage Card */}
              <div className="mt-4 rounded-xl border border-slate-300 bg-slate-50 p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    <strong>Kỹ năng:</strong> {rdg.skill} · <strong>Ngữ pháp:</strong> {rdg.grammar}
                  </span>
                  <button
                    type="button"
                    onClick={() => tts.speakText(`rdg-${rdg.id}`, rdg.passage, state.config.preferredAccent, state.config.ttsRate)}
                    className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-0.5 font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-sky-700" /> Nghe bài đọc
                  </button>
                </div>
                <div className="whitespace-pre-line font-serif text-[14.5px] leading-relaxed text-slate-900">
                  {rdg.passage}
                </div>
                <div className="mt-3 border-t border-slate-200 pt-2 text-xs text-slate-600">
                  <strong>Từ khóa bài đọc:</strong> {rdg.vocab}
                </div>
              </div>

              {/* Interactive Reading Questions */}
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900">Câu hỏi đọc hiểu ({rdg.quizItems.length} câu)</h3>
                  <span className="text-xs font-bold text-teal-800">
                    Điểm: {rdgProg.scorePct !== null ? `${Math.round(rdgProg.scorePct * 100)}%` : 'Chưa làm'}
                  </span>
                </div>

                {rdg.quizItems.map((qi) => {
                  const picked = rdgProg.answers[qi.num];
                  const reveal = Boolean(picked || showRdgEvidence[rdg.id]);
                  return (
                    <div key={qi.num} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <div className="mb-2 text-sm font-semibold text-slate-900">
                        Q{qi.num}. {qi.question}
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
                              onClick={() => handleRdgQuizPick(qi.num, ch.label)}
                              className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${cls}`}
                            >
                              <span className="font-bold">({ch.label})</span>
                              <span>{ch.text}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Exact Quote Evidence Reveal */}
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowRdgEvidence((p) => ({ ...p, [rdg.id]: !p[rdg.id] }))}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  {showRdgEvidence[rdg.id] ? 'Ẩn Dẫn chứng & Giải thích' : 'Xem Đáp án, Giải thích & Dẫn chứng (Exact Quote)'}
                </button>
                {showRdgEvidence[rdg.id] && (
                  <div className="mt-2 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-slate-800">
                    <div>
                      <strong className="text-emerald-950">Đáp án ({rdg.answer}) &amp; Giải thích:</strong>
                      <p className="mt-1 whitespace-pre-line">{rdg.explanation}</p>
                    </div>
                    <div className="rounded-lg bg-white p-2.5">
                      <strong className="text-indigo-800">Dẫn chứng trích dẫn trong văn bản:</strong>
                      <p className="mt-0.5 italic">{rdg.evidence}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
