import React, { useState } from 'react';
import { Calendar, CheckCircle2, Compass, PlayCircle, Search } from 'lucide-react';
import { CURRICULUM_DATA } from '../data';
import type { AppState, PageId } from '../types/learning';
import { computeFullAnalytics } from '../utils/learningEngine';

interface RoadmapCalendarPageProps {
  state: AppState;
  analytics: ReturnType<typeof computeFullAnalytics>;
  onJumpToDay: (day: number) => void;
  onNavigate: (page: PageId, ctx?: { day?: number }) => void;
}

const PHASES = [
  'Tất cả 90 ngày',
  'Giai đoạn 1: English Foundation',
  'Giai đoạn 2: Basic English',
  'Giai đoạn 3: TOEIC Foundation',
  'Giai đoạn 4: TOEIC Intensive',
  'Giai đoạn 5: Mock Test',
];

export const RoadmapCalendarPage: React.FC<RoadmapCalendarPageProps> = ({
  analytics,
  onJumpToDay,
}) => {
  const [tab, setTab] = useState<'calendar' | 'curriculum' | 'parts'>('calendar');
  const [phaseFilter, setPhaseFilter] = useState('Tất cả 90 ngày');
  const [query, setQuery] = useState('');

  const colorStyle = (code: string) => {
    switch (code) {
      case 'HT':
        return 'bg-emerald-700 text-white border-emerald-800';
      case 'MP':
        return 'bg-emerald-200 text-emerald-950 border-emerald-400';
      case 'BL':
        return 'bg-rose-200 text-rose-900 border-rose-400';
      case 'QH':
        return 'bg-amber-200 text-amber-950 border-amber-400';
      case 'NG':
        return 'bg-slate-200 text-slate-700 border-slate-300';
      default:
        return 'bg-white text-slate-500 border-slate-200';
    }
  };

  const filteredDays = CURRICULUM_DATA.days.filter((d) => {
    if (phaseFilter !== 'Tất cả 90 ngày' && !d.phase.includes(phaseFilter.split(':')[0])) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        d.topic.toLowerCase().includes(q) ||
        d.objective.toLowerCase().includes(q) ||
        d.linkedCodes.toLowerCase().includes(q) ||
        String(d.day) === q.trim()
      );
    }
    return true;
  });

  const htCount = analytics.computedDays.filter((d) => d.colorCode === 'HT').length;
  const mpCount = analytics.computedDays.filter((d) => d.colorCode === 'MP').length;
  const blCount = analytics.computedDays.filter((d) => d.colorCode === 'BL').length;
  const qhCount = analytics.computedDays.filter((d) => d.colorCode === 'QH').length;
  const ngCount = analytics.computedDays.filter((d) => d.colorCode === 'NG').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
            Lộ trình Chi tiết 90 Ngày &amp; Lịch Heatmap Trực quan (225 Giờ)
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Đồng bộ 100% từ sheet <strong>LO_TRINH_90_NGAY</strong>, <strong>LEARNING_CALENDAR</strong> &amp; <strong>THEO_DOI</strong>. Bấm vào bất kỳ ô ngày nào để mở bài học ngày đó.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'calendar', label: 'Lịch 90 Ngày & Heatmap', icon: Calendar },
            { id: 'curriculum', label: 'Giáo trình chi tiết 90 ngày', icon: CheckCircle2 },
            { id: 'parts', label: 'Chiến lược 7 Part TOEIC', icon: Compass },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  tab === t.id
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: HEATMAP CALENDAR & 3-MONTH VIEW */}
      {tab === 'calendar' && (
        <div className="space-y-4">
          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { lbl: 'HT — Đạt Streak', cnt: htCount, cls: 'bg-emerald-700 text-white' },
              { lbl: 'MP — Một phần / Bù', cnt: mpCount, cls: 'bg-emerald-200 text-emerald-950' },
              { lbl: 'BL — Bỏ lỡ', cnt: blCount, cls: 'bg-rose-200 text-rose-900' },
              { lbl: 'QH — Ôn quá hạn', cnt: qhCount, cls: 'bg-amber-200 text-amber-950' },
              { lbl: 'NG — Nghỉ có KH', cnt: ngCount, cls: 'bg-slate-200 text-slate-800' },
              { lbl: 'Tỷ lệ duy trì tổng', cnt: `${Math.round(analytics.overallCompletionRate * 100)}%`, cls: 'bg-sky-50 text-sky-900 border border-sky-200' },
            ].map((item) => (
              <div key={item.lbl} className={`rounded-xl px-3 py-2 text-center shadow-sm ${item.cls}`}>
                <div className="text-[11px] font-bold">{item.lbl}</div>
                <div className="text-lg font-extrabold">{item.cnt}</div>
              </div>
            ))}
          </div>

          {/* 3-Month Grid (Month 1: 1-30, Month 2: 31-60, Month 3: 61-90) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {[
              { title: 'Tháng 1 (Ngày 1–30)', s: 1, e: 30 },
              { title: 'Tháng 2 (Ngày 31–60)', s: 31, e: 60 },
              { title: 'Tháng 3 (Ngày 61–90)', s: 61, e: 90 },
            ].map((m) => (
              <div key={m.title} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
                <h2 className="mb-2.5 text-sm font-bold text-slate-900">{m.title}</h2>
                <div className="grid grid-cols-7 gap-1.5">
                  {analytics.computedDays
                    .filter((d) => d.day >= m.s && d.day <= m.e)
                    .map((d) => {
                      const isToday = d.dateIso === analytics.todayIso;
                      return (
                        <button
                          key={d.day}
                          type="button"
                          onClick={() => onJumpToDay(d.day)}
                          title={`Ngày ${d.day} (${d.dateIso}): ${d.topic} — ${d.calendarStatus} (${d.actualMinutes}p)`}
                          className={`flex flex-col items-center justify-center rounded-lg border py-1.5 text-xs font-bold transition hover:scale-105 ${colorStyle(
                            d.colorCode
                          )} ${isToday ? 'ring-2 ring-amber-500 ring-offset-1' : ''}`}
                        >
                          <span>{d.day}</span>
                          <span className="text-[9px] font-normal opacity-80">{d.actualMinutes > 0 ? `${d.actualMinutes}p` : d.colorCode}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>

          {/* Phase Progress Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-sm font-bold text-slate-900">Tiến độ 5 Giai đoạn Lộ trình</h2>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-5">
              {analytics.phaseStats.map((ph) => (
                <div key={ph.name} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-extrabold text-slate-900">{ph.name}</div>
                  <div className="text-[11px] text-slate-500">Ngày {ph.d1}–{ph.d2} ({ph.totalDays} ngày)</div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full bg-emerald-600" style={{ width: `${Math.round(ph.progressPct * 100)}%` }} />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11px] font-semibold text-slate-700">
                    <span>Streak: {ph.completed}/{ph.totalDays}</span>
                    <span>Mastered: {ph.vocMastered}/{ph.vocTotal}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 13-Week Heatmap Strip */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-sm font-bold text-slate-900">Heatmap 13 Tuần Học Tập</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-center text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-2 text-left">Tuần</th>
                    <th>N1</th>
                    <th>N2</th>
                    <th>N3</th>
                    <th>N4</th>
                    <th>N5</th>
                    <th>N6</th>
                    <th>N7</th>
                    <th>Phút thực tế</th>
                    <th>Đạt Streak</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.weeks.map((wk) => (
                    <tr key={wk.week} className="border-b border-slate-100">
                      <td className="p-2 text-left font-bold text-slate-900">
                        Tuần {wk.week} <span className="font-normal text-slate-400">(N{wk.d1}–{wk.d2})</span>
                      </td>
                      {Array.from({ length: 7 }, (_, off) => {
                        const dnum = wk.d1 + off;
                        const dayObj = analytics.computedDays.find((x) => x.day === dnum);
                        if (!dayObj) return <td key={off} className="p-1 text-slate-300">—</td>;
                        return (
                          <td key={off} className="p-1">
                            <button
                              type="button"
                              onClick={() => onJumpToDay(dayObj.day)}
                              className={`w-10 rounded border py-1 text-[11px] font-bold ${colorStyle(dayObj.colorCode)}`}
                              title={`Ngày ${dayObj.day}: ${dayObj.calendarStatus}`}
                            >
                              {dayObj.colorCode}
                            </button>
                          </td>
                        );
                      })}
                      <td className="font-mono font-bold text-slate-800">{wk.mins}p</td>
                      <td className="font-bold text-teal-800">
                        {wk.streakDays}/{wk.plannedDays}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FULL 90-DAY SYLLABUS */}
      {tab === 'curriculum' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex flex-wrap gap-1.5">
              {PHASES.map((ph) => (
                <button
                  key={ph}
                  type="button"
                  onClick={() => setPhaseFilter(ph)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    phaseFilter === ph ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {ph.includes(':') ? ph.split(':')[0] : ph}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm ngày, chủ đề, mã bài..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-8 pr-3 text-xs"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredDays.map((d) => {
              const st = analytics.computedDays.find((x) => x.day === d.day);
              return (
                <div key={d.day} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">
                          Ngày {d.day}
                        </span>
                        <span className="text-xs font-semibold text-teal-800">{d.phase}</span>
                        <span className="text-xs text-slate-500">{st?.dateIso}</span>
                        {d.milestone && d.milestone !== 'Không' && d.milestone !== '—' && (
                          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                            ★ {d.milestone}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 text-base font-bold text-slate-900">{d.topic}</h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onJumpToDay(d.day)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      <span>Vào học Ngày {d.day}</span>
                    </button>
                  </div>

                  <p className="mt-1.5 text-xs text-slate-700">
                    <strong>Mục tiêu:</strong> {d.objective}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-amber-900">Ôn từ: {d.alloc.vocabReview}p</span>
                    <span className="rounded bg-sky-50 px-2 py-0.5 text-sky-900">Từ mới: {d.alloc.vocabNew}p</span>
                    <span className="rounded bg-indigo-50 px-2 py-0.5 text-indigo-900">Ngữ pháp: {d.alloc.grammar}p</span>
                    <span className="rounded bg-cyan-50 px-2 py-0.5 text-cyan-900">Listening: {d.alloc.listening}p</span>
                    <span className="rounded bg-teal-50 px-2 py-0.5 text-teal-900">Reading: {d.alloc.reading}p</span>
                    <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-900">KT &amp; Lỗi: {d.alloc.reviewError}p</span>
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-white">Tổng: {d.alloc.total}p</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-600">
                    <strong>Mã bài:</strong> {d.linkedCodes}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: PART 1-7 DEEP STRATEGY GUIDES */}
      {tab === 'parts' && (
        <div className="space-y-3">
          {CURRICULUM_DATA.partGuides.map((pg) => (
            <div key={pg.part} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <h2 className="text-base font-extrabold text-slate-900">
                  {pg.part} — {pg.structure}
                </h2>
                <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                  {pg.timing}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 text-xs leading-relaxed text-slate-700 md:grid-cols-2">
                <div>
                  <p>
                    <strong className="text-slate-900">Dạng câu hỏi chính:</strong> {pg.questionTypes}
                  </p>
                  <p className="mt-1.5">
                    <strong className="text-slate-900">Kỹ năng &amp; Kiến thức cần:</strong> {pg.skills} ({pg.knowledge})
                  </p>
                  <p className="mt-1.5">
                    <strong className="text-slate-900">Từ khóa trọng tâm:</strong> {pg.keywords}
                  </p>
                </div>
                <div>
                  <p>
                    <strong className="text-teal-900">Chiến lược làm bài từng bước:</strong> {pg.strategy}
                  </p>
                  <p className="mt-1.5">
                    <strong className="text-rose-800">Bẫy thường gặp:</strong> {pg.traps}
                  </p>
                  <p className="mt-1.5 rounded-lg bg-slate-50 p-2 italic text-slate-800">{pg.example}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
