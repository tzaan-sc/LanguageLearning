import React, { useEffect, useState } from 'react';
import { Clock, Pause, Play, PlusCircle, RotateCcw } from 'lucide-react';

interface StudyTimerWidgetProps {
  activeDay: number;
  dayMinutesLogged: number;
  onAddMinutes: (day: number, mins: number) => void;
}

export const StudyTimerWidget: React.FC<StudyTimerWidgetProps> = ({
  activeDay,
  dayMinutesLogged,
  onAddMinutes,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const display = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const handleLog = () => {
    const minsToAdd = Math.max(1, Math.round(seconds / 60));
    onAddMinutes(activeDay, minsToAdd);
    setRunning(false);
    setSeconds(0);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
        <Clock className={`h-4 w-4 ${running ? 'text-emerald-600 animate-pulse' : 'text-slate-500'}`} />
        <span className="font-mono text-sm font-bold text-slate-900">{display}</span>
      </div>
      <button
        type="button"
        onClick={() => setRunning((r) => !r)}
        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition ${
          running ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 'bg-emerald-600 text-white hover:bg-emerald-700'
        }`}
      >
        {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        <span>{running ? 'Tạm dừng' : 'Bấm giờ'}</span>
      </button>
      {seconds > 0 && (
        <>
          <button
            type="button"
            onClick={handleLog}
            className="inline-flex items-center gap-1 rounded-lg bg-sky-700 px-2 py-1 text-xs font-semibold text-white hover:bg-sky-800"
            title={`Cộng vào số phút Ngày ${activeDay}`}
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>+Lưu N{activeDay}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSeconds(0);
            }}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            title="Đặt lại đồng hồ"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </>
      )}
      <span className="hidden xl:inline text-[11px] text-slate-500">
        N{activeDay}: <strong className="text-slate-800">{dayMinutesLogged}</strong>p
      </span>
    </div>
  );
};
