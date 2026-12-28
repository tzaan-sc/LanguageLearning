import React, { useEffect, useState } from 'react';
import { Play, Square, Volume2 } from 'lucide-react';
import { buildListeningSegments, tts, type SpeechSegment } from '../utils/tts';

interface AudioPlayerBoxProps {
  playId: string;
  textToSpeak: string;
  segments?: SpeechSegment[];
  accent: 'US' | 'UK';
  rate: number;
  onChangeAccent?: (a: 'US' | 'UK') => void;
  onChangeRate?: (r: number) => void;
  label?: string;
  compact?: boolean;
}

export const AudioPlayerBox: React.FC<AudioPlayerBoxProps> = ({
  playId,
  textToSpeak,
  segments,
  accent,
  rate,
  onChangeAccent,
  onChangeRate,
  label = 'Phát Audio TTS',
  compact = false,
}) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const supported = tts.isSupported();

  useEffect(() => {
    return tts.subscribe(setPlayingId);
  }, []);

  const isPlaying = playingId === playId;

  const handleToggle = () => {
    if (isPlaying) {
      tts.stop();
      return;
    }
    const segs = segments && segments.length > 0 ? segments : buildListeningSegments(textToSpeak);
    tts.playSegments(playId, segs, accent, rate);
  };

  if (!supported) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
        Trình duyệt hiện tại không hỗ trợ Web Speech TTS — hãy mở Chrome/Edge hoặc dùng Transcript bên dưới.
      </div>
    );
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleToggle}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
          isPlaying
            ? 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100'
            : 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100'
        }`}
        title={isPlaying ? 'Dừng đọc' : `Nghe (${accent} ${rate}x)`}
      >
        {isPlaying ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
        <span>{isPlaying ? 'Dừng' : label}</span>
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-2.5">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleToggle}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition ${
            isPlaying ? 'bg-rose-600 hover:bg-rose-700' : 'bg-sky-700 hover:bg-sky-800'
          }`}
        >
          {isPlaying ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
          <span>{isPlaying ? 'Dừng phát' : label}</span>
        </button>
        <div className="text-xs text-slate-600">
          <span className="font-medium text-sky-900">Audio mô phỏng TTS</span>
          <span className="hidden sm:inline"> · Nghe trước rồi mới mở Transcript</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {onChangeAccent && (
          <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 bg-white text-xs font-semibold">
            {(['US', 'UK'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => onChangeAccent(a)}
                className={`px-2 py-1 transition ${accent === a ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                {a}
              </button>
            ))}
          </div>
        )}
        {onChangeRate && (
          <select
            value={rate}
            onChange={(e) => onChangeRate(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700"
            aria-label="Tốc độ đọc"
          >
            <option value={0.75}>0.75x (Rất chậm)</option>
            <option value={0.85}>0.85x (Nền tảng)</option>
            <option value={0.95}>0.95x (Chuẩn học)</option>
            <option value={1.0}>1.0x (Thi thật)</option>
            <option value={1.15}>1.15x (Thử thách)</option>
          </select>
        )}
      </div>
    </div>
  );
};
