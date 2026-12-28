import React, { useState } from 'react';
import { BookmarkPlus, Camera, CheckCircle2, Eye, EyeOff, FileText, XCircle } from 'lucide-react';
import type { ErrorEntry, MCQQuestion, PartName } from '../types/learning';
import { AudioPlayerBox } from './AudioPlayerBox';
import { buildListeningSegments, type SpeechSegment } from '../utils/tts';
import { addDaysIso, getTodayIso } from '../utils/learningEngine';

interface QuizQuestionCardProps {
  q: MCQQuestion;
  index?: number;
  selectedChoice?: string;
  onSelectChoice: (label: string) => void;
  showFeedbackImmediately?: boolean; // true in Practice / after exam submit; false during active Mock
  accent: 'US' | 'UK';
  rate: number;
  onChangeAccent?: (a: 'US' | 'UK') => void;
  onChangeRate?: (r: number) => void;
  onLogError?: (err: Omit<ErrorEntry, 'id'>) => void;
  alreadyLoggedError?: boolean;
}

export const QuizQuestionCard: React.FC<QuizQuestionCardProps> = ({
  q,
  index,
  selectedChoice,
  onSelectChoice,
  showFeedbackImmediately = true,
  accent,
  rate,
  onChangeAccent,
  onChangeRate,
  onLogError,
  alreadyLoggedError = false,
}) => {
  const [revealTranscript, setRevealTranscript] = useState(false);
  const meta = q.parsed || q.audio;
  const mode = meta?.mode || 'reading_plain';
  const isListening =
    mode === 'part1_photo' || mode === 'part2_audio' || mode === 'part34_audio' || mode === 'tts_prompt';

  const hasAnswered = Boolean(selectedChoice);
  const isCorrect = hasAnswered && selectedChoice === q.answer;
  const revealFeedback = showFeedbackImmediately && hasAnswered;
  const canSeeSpokenText = revealTranscript || revealFeedback;

  // Build authentic TTS speech segments depending on Part!
  const buildAudioForQuestion = (): { text: string; segs?: SpeechSegment[]; btnLabel: string } => {
    if (mode === 'part1_photo') {
      const segs: SpeechSegment[] = [
        { text: `Question ${index !== undefined ? index + 1 : ''}. Look at the photograph.`, gender: 'neutral', pauseAfterMs: 450 },
        ...q.choices.map((c) => ({
          text: `${c.label}. ${c.text}`,
          gender: 'male' as const,
          pauseAfterMs: 550,
        })),
      ];
      return { text: '', segs, btnLabel: 'Nghe 4 câu mô tả (A–D)' };
    }
    if (mode === 'part2_audio') {
      const segs: SpeechSegment[] = [
        { text: meta?.ttsTranscript || q.prompt, gender: 'female', pauseAfterMs: 650 },
        ...q.choices.map((c) => ({
          text: `${c.label}. ${c.text}`,
          gender: 'male' as const,
          pauseAfterMs: 500,
        })),
      ];
      return { text: '', segs, btnLabel: 'Nghe Câu hỏi + 3 phản hồi (A–C)' };
    }
    if (mode === 'part34_audio') {
      const segs = buildListeningSegments(meta?.ttsTranscript || q.prompt);
      return { text: meta?.ttsTranscript || q.prompt, segs, btnLabel: 'Phát Audio Hội thoại / Bài nói' };
    }
    return { text: meta?.ttsTranscript || q.prompt, btnLabel: 'Nghe câu tiếng Anh' };
  };

  const audioSpec = buildAudioForQuestion();

  const handleSaveError = () => {
    if (!onLogError || !selectedChoice) return;
    const today = getTodayIso();
    const mappedPart: PartName =
      q.part && ['Foundation', 'Part 1', 'Part 2', 'Part 3', 'Part 4', 'Part 5', 'Part 6', 'Part 7'].includes(q.part)
        ? (q.part as PartName)
        : q.skill === 'Listening'
        ? 'Foundation'
        : 'Part 5';
    const guessedCategory =
      q.skill === 'Listening'
        ? 'Không nhận ra âm'
        : q.part === 'Part 5'
        ? 'Sai ngữ pháp'
        : q.part === 'Part 7'
        ? 'Đọc không tìm được thông tin'
        : 'Không hiểu ngữ cảnh';
    onLogError({
      date: today,
      questionRef: `${q.id}${q.part ? ` (${q.part})` : ''}`,
      part: mappedPart,
      chosen: selectedChoice,
      correct: q.answer,
      category: guessedCategory,
      knowledge: q.knowledge || q.qtype || q.skill,
      explanation: q.explanation,
      fixPlan: q.trap ? `Tránh bẫy: ${q.trap}` : 'Xem lại giải thích & làm lại câu tương tự sau 3 ngày.',
      reviewDate: addDaysIso(today, 3),
      status: 'Chưa sửa',
    });
  };

  return (
    <div
      className={`rounded-2xl border bg-white p-4 shadow-sm transition ${
        revealFeedback
          ? isCorrect
            ? 'border-emerald-300 ring-1 ring-emerald-100'
            : 'border-rose-300 ring-1 ring-rose-100'
          : 'border-slate-200'
      }`}
    >
      {/* Header bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">
            {index !== undefined ? `Câu ${index + 1}` : q.id}
          </span>
          <span className="text-xs font-semibold text-slate-500">{q.id}</span>
          {q.part && (
            <span className="rounded-md bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-800">{q.part}</span>
          )}
          {q.qtype && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{q.qtype}</span>}
          {q.difficulty && (
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">{q.difficulty}</span>
          )}
          {q.cefr && (
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-800">{q.cefr}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Mục tiêu ~{q.targetSec}s</span>
          {revealFeedback && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}
            >
              {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
              {isCorrect ? 'Đúng' : `Sai (ĐA: ${q.answer})`}
            </span>
          )}
        </div>
      </div>

      {/* Part 1 Photo Description Card */}
      {mode === 'part1_photo' && meta?.photoDesc && (
        <div className="mb-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-800">
            <Camera className="h-4 w-4" /> Mô tả bối cảnh ảnh (Part 1 Scene)
          </div>
          <p className="text-sm font-medium text-slate-800">{meta.photoDesc}</p>
        </div>
      )}

      {/* Reading Passage Box (Part 6 / Part 7 / Shared Double-Triple) */}
      {mode === 'reading_passage' && meta?.passageText && (
        <div className="mb-3 rounded-xl border border-slate-300 bg-slate-50 p-3.5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              {meta.passageType || 'Văn bản đọc hiểu'}
            </span>
            {meta.sharedRefId && (
              <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                Ngữ cảnh chung từ {meta.sharedRefId}
              </span>
            )}
          </div>
          <div className="whitespace-pre-line text-sm leading-relaxed text-slate-800">{meta.passageText}</div>
        </div>
      )}

      {/* Listening Audio Controls & Blind-Mode Transcript Toggle */}
      {isListening && (
        <div className="mb-3 space-y-2">
          <AudioPlayerBox
            playId={`q-${q.id}`}
            textToSpeak={audioSpec.text}
            segments={audioSpec.segs}
            accent={accent}
            rate={rate}
            onChangeAccent={onChangeAccent}
            onChangeRate={onChangeRate}
            label={audioSpec.btnLabel}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-500">
              {canSeeSpokenText
                ? 'Đang hiển thị lời thoại / câu tiếng Anh để đối chiếu.'
                : 'Chế độ Nghe Mù đang bật: hãy nghe bằng tai trước khi mở chữ.'}
            </span>
            <button
              type="button"
              onClick={() => setRevealTranscript((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
            >
              {canSeeSpokenText ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{canSeeSpokenText ? 'Ẩn lời thoại / chữ' : 'Mở lời thoại (Transcript)'}</span>
            </button>
          </div>
          {canSeeSpokenText && meta?.ttsTranscript && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800">
              <div className="mb-1 text-xs font-bold uppercase text-slate-500">
                Transcript Audio {meta.sharedRefId ? `(từ ${meta.sharedRefId})` : ''}:
              </div>
              <div className="whitespace-pre-line leading-relaxed">{meta.ttsTranscript}</div>
            </div>
          )}
        </div>
      )}

      {/* Question Prompt */}
      <div className="mb-3 text-sm font-semibold leading-relaxed text-slate-900 sm:text-[15px]">
        {meta?.printedQuestion || q.prompt}
      </div>

      {/* Choices A-D */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {q.choices.map((ch) => {
          const picked = selectedChoice === ch.label;
          const isRightKey = ch.label === q.answer;
          const blindSpokenOption = (mode === 'part1_photo' || mode === 'part2_audio') && !canSeeSpokenText;

          let cardCls = 'border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50/40 text-slate-800';
          if (revealFeedback) {
            if (isRightKey) {
              cardCls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
            } else if (picked) {
              cardCls = 'border-rose-400 bg-rose-50 text-rose-900';
            } else {
              cardCls = 'border-slate-200 bg-slate-50/60 text-slate-500';
            }
          } else if (picked) {
            cardCls = 'border-sky-600 bg-sky-50 text-sky-950 ring-1 ring-sky-500 font-semibold';
          }

          return (
            <button
              key={ch.label}
              type="button"
              onClick={() => onSelectChoice(ch.label)}
              className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition ${cardCls}`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                  revealFeedback && isRightKey
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : picked
                    ? 'border-sky-700 bg-sky-700 text-white'
                    : 'border-slate-300 bg-slate-50 text-slate-700'
                }`}
              >
                {ch.label}
              </span>
              <span className="leading-snug">
                {blindSpokenOption ? (
                  <span className="italic text-slate-400">Phương án ({ch.label}) — Nghe qua loa bên trên</span>
                ) : (
                  ch.text
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Feedback & Explanation Box */}
      {revealFeedback && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-slate-900">
              Giải thích chi tiết (Đáp án đúng: {q.answer})
            </span>
            {!isCorrect && onLogError && (
              <button
                type="button"
                onClick={handleSaveError}
                disabled={alreadyLoggedError}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  alreadyLoggedError
                    ? 'bg-emerald-100 text-emerald-800 cursor-default'
                    : 'bg-rose-600 text-white hover:bg-rose-700'
                }`}
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                <span>{alreadyLoggedError ? 'Đã lưu vào Sổ Lỗi' : 'Lưu vào Error Notebook'}</span>
              </button>
            )}
          </div>
          <p className="whitespace-pre-line text-slate-700 leading-relaxed">{q.explanation}</p>
          {(q.knowledge || q.trap) && (
            <div className="mt-2 flex flex-wrap gap-3 border-t border-slate-200 pt-2 text-xs text-slate-600">
              {q.knowledge && (
                <span>
                  <strong className="text-slate-800">Kiến thức:</strong> {q.knowledge}
                </span>
              )}
              {q.trap && (
                <span>
                  <strong className="text-rose-700">Bẫy thường gặp:</strong> {q.trap}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
