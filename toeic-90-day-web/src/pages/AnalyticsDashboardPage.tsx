import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, ExternalLink, Flame, Lock, ShieldCheck, Trophy } from 'lucide-react';
import { CURRICULUM_DATA } from '../data';
import type { AppState } from '../types/learning';
import { computeFullAnalytics } from '../utils/learningEngine';

interface AnalyticsDashboardPageProps {
  state: AppState;
  analytics: ReturnType<typeof computeFullAnalytics>;
  onUpdateWeeklyNote: (week: number, note: string) => void;
}

export const AnalyticsDashboardPage: React.FC<AnalyticsDashboardPageProps> = ({
  state,
  analytics,
  onUpdateWeeklyNote,
}) => {
  const [tab, setTab] = useState<'dashboard' | 'streak_badges' | 'weekly' | 'refs'>('dashboard');

  const weeklyChartData = analytics.weeks.map((w) => ({
    name: `T${w.week}`,
    minutes: w.mins,
    listening: Math.round(w.lisAvg * 100),
    reading: Math.round(w.rdgAvg * 100),
    grammar: Math.round(w.grmAvg * 100),
  }));

  const partChartData = analytics.partStats.map((p) => ({
    part: p.part,
    accuracy: Math.round(p.accuracy * 100),
    attempted: p.attempted,
  }));

  const errorChartData = analytics.errByCategory.map((e) => ({
    name: e.category,
    count: e.count,
  }));

  const unlockedBadgesCount = analytics.achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-4">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
            Dashboard Tổng quan, Streak &amp; Huy hiệu, Báo cáo Tuần &amp; Nguồn Xác minh
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            100% số liệu và biểu đồ được tính trực tiếp từ dữ liệu học thật (ZERO số liệu giả).
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'dashboard', label: 'Dashboard 5 Nhóm + Biểu đồ' },
            { id: 'streak_badges', label: `Streak, XP & 11 Huy hiệu (${unlockedBadgesCount}/11)` },
            { id: 'weekly', label: 'Báo cáo 13 Tuần' },
            { id: 'refs', label: '13 Nguồn & Minh bạch' },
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

      {/* ==================== TAB 1: DASHBOARD + 4 RECHARTS ==================== */}
      {tab === 'dashboard' && (
        <div className="space-y-4">
          {/* Group 1 & 2: Overview + Performance KPIs */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {[
              { lbl: 'Tổng ngày đạt Streak', val: `${analytics.totalStudyDays} / 90`, sub: `${Math.round((analytics.totalStudyDays / 90) * 100)}% lộ trình` },
              { lbl: 'Tổng giờ học thực tế', val: `${(analytics.totalMinutes / 60).toFixed(1)}h`, sub: `Mục tiêu 225h (${analytics.totalMinutes}p)` },
              { lbl: 'Current / Longest Streak', val: `${analytics.currentStreak} / ${analytics.longestStreak}`, sub: `Bỏ lỡ: ${analytics.totalMissedDays}d · Nghỉ KH: ${analytics.plannedRestDays}d` },
              { lbl: 'XP & Cấp độ', val: `${analytics.totalXp.toLocaleString()} XP`, sub: analytics.level },
              { lbl: 'Từ vựng & Ngữ pháp', val: `${analytics.learnedVocabCount}/360 · ${analytics.grammarCompleted}/42`, sub: `Mastered: ${analytics.masteredCount} | Nhớ: ${Math.round(analytics.retentionTotal * 100)}%` },
            ].map((k) => (
              <div key={k.lbl} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
                <div className="text-[11px] font-bold uppercase text-slate-500">{k.lbl}</div>
                <div className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">{k.val}</div>
                <div className="mt-0.5 text-xs text-slate-600">{k.sub}</div>
              </div>
            ))}
          </div>

          {/* Separate Listening vs Reading Summary Bar */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5">
              <div className="text-xs font-bold text-sky-900">Điểm TB Listening tổng hợp</div>
              <div className="mt-1 text-2xl font-extrabold text-sky-950">{Math.round(analytics.combinedListeningPct * 100)}%</div>
            </div>
            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-3.5">
              <div className="text-xs font-bold text-teal-900">Điểm TB Reading tổng hợp</div>
              <div className="mt-1 text-2xl font-extrabold text-teal-950">{Math.round(analytics.combinedReadingPct * 100)}%</div>
            </div>
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5">
              <div className="text-xs font-bold text-indigo-900">Điểm TB Ngữ pháp</div>
              <div className="mt-1 text-2xl font-extrabold text-indigo-950">{Math.round(analytics.grammarAvg * 100)}%</div>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5">
              <div className="text-xs font-bold text-amber-900">Kỹ năng yếu nhất (Đầu vào)</div>
              <div className="mt-1 text-base font-extrabold text-amber-950">{analytics.diag.weakestSkill}</div>
            </div>
          </div>

          {/* 4 Charts Grid */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-slate-900">Biểu đồ 1: Số phút học thực tế qua 13 Tuần</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="minutes" name="Phút học" fill="#0f766e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-slate-900">Biểu đồ 2: Xu hướng Listening vs Reading vs Grammar (%)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="listening" name="Listening (%)" stroke="#0284c7" strokeWidth={2} />
                    <Line type="monotone" dataKey="reading" name="Reading (%)" stroke="#0f766e" strokeWidth={2} />
                    <Line type="monotone" dataKey="grammar" name="Grammar (%)" stroke="#6d28d9" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-slate-900">Biểu đồ 3: Độ chính xác theo 7 Part TOEIC (%)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={partChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="part" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="accuracy" name="Chính xác (%)" fill="#1b365d" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="mb-3 text-sm font-bold text-slate-900">Biểu đồ 4: Phân bổ 9 Nhóm Lỗi Sai (Error Notebook)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={errorChartData} layout="vertical" margin={{ left: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="name" width={145} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Số lỗi" fill="#dc2626" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: STREAK, XP, 5 LEVELS & 11 BADGES ==================== */}
      {tab === 'streak_badges' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
                <Flame className="h-5 w-5 text-amber-500" />
                Chỉ số Learning Streak (10 Quy tắc chặt)
              </h2>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-amber-50 p-3">
                  <div className="text-amber-800">Current Streak</div>
                  <div className="text-2xl font-extrabold text-amber-950">{analytics.currentStreak} ngày</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-slate-600">Longest Streak (Kỷ lục)</div>
                  <div className="text-2xl font-extrabold text-slate-900">{analytics.longestStreak} ngày</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-slate-600">Weekly Consistency (7d)</div>
                  <div className="text-lg font-extrabold text-slate-900">{Math.round(analytics.weeklyConsistency * 100)}%</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-slate-600">Monthly Consistency (30d)</div>
                  <div className="text-lg font-extrabold text-slate-900">{Math.round(analytics.monthlyConsistency * 100)}%</div>
                </div>
              </div>
              <p className="mt-2.5 text-[11px] text-slate-500">
                *Chỉ tính Đạt Streak khi đạt ≥{state.config.streakThresholdMinutes} phút &amp; 7/7 nhiệm vụ; ngày nghỉ kế hoạch không tính là bỏ lỡ; học bù không sửa Streak quá khứ.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
                <Trophy className="h-5 w-5 text-teal-600" />
                Điểm Kinh Nghiệm (XP) &amp; 5 Cấp độ
              </h2>
              <div className="flex items-baseline justify-between">
                <div className="text-3xl font-extrabold text-slate-900">{analytics.totalXp.toLocaleString()} XP</div>
                <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-extrabold text-teal-900">
                  Cấp: {analytics.level}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Cần thêm <strong>{analytics.nextLevelXp.toLocaleString()} XP</strong> để lên cấp kế tiếp.
              </p>
              <div className="mt-3 grid grid-cols-5 gap-1 text-center text-[10px] font-semibold">
                {[
                  { name: 'Beginner', range: '0–499' },
                  { name: 'Learner', range: '500–1499' },
                  { name: 'Interm.', range: '1500–2999' },
                  { name: 'Advanced', range: '3000–4999' },
                  { name: 'Master', range: '5000+' },
                ].map((lv) => (
                  <div
                    key={lv.name}
                    className={`rounded-lg border p-1.5 ${
                      analytics.level.startsWith(lv.name.slice(0, 5))
                        ? 'border-teal-600 bg-teal-50 text-teal-900 font-bold'
                        : 'border-slate-200 bg-slate-50 text-slate-500'
                    }`}
                  >
                    <div>{lv.name}</div>
                    <div>{lv.range}</div>
                  </div>
                ))}
              </div>
              <p className="mt-2.5 text-[11px] text-slate-500">
                *XP đo độ chuyên cần (không cộng trùng), không đại diện điểm năng lực TOEIC.
              </p>
            </div>
          </div>

          {/* 11 Achievements Gallery */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
              <Award className="h-5 w-5 text-amber-600" />
              11 Huy Hiệu Thành Tích (Tự động mở khóa khi đủ điều kiện)
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {analytics.achievements.map((a) => (
                <div
                  key={a.id}
                  className={`rounded-xl border p-3.5 transition ${
                    a.unlocked
                      ? 'border-emerald-400 bg-emerald-50/80 shadow-sm'
                      : 'border-slate-200 bg-slate-50 opacity-85'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{a.name}</span>
                    {a.unlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 text-[11px] font-bold text-white">
                        <Trophy className="h-3 w-3" /> ĐÃ MỞ KHÓA
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        <Lock className="h-3 w-3" /> Chưa đạt
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{a.desc}</p>
                  <div className="mt-2 text-xs font-bold text-indigo-800">Tiến độ: {a.progress}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: WEEKLY REVIEW (13 WEEKS) ==================== */}
      {tab === 'weekly' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-slate-900">
            Báo Cáo Hằng Tuần (13 Tuần — Tự động từ dữ liệu học thật)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="p-2">Tuần</th>
                  <th className="p-2">Ngày</th>
                  <th className="p-2 text-center">Phút học</th>
                  <th className="p-2 text-center">Streak</th>
                  <th className="p-2 text-center">Nhớ từ</th>
                  <th className="p-2 text-center">Listening</th>
                  <th className="p-2 text-center">Reading</th>
                  <th className="p-2 text-center">Grammar</th>
                  <th className="p-2 text-center">Lỗi</th>
                  <th className="p-2">Mục tiêu tự động</th>
                  <th className="p-2">Nhận xét cá nhân</th>
                </tr>
              </thead>
              <tbody>
                {analytics.weeks.map((w, idx) => (
                  <tr key={w.week} className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                    <td className="border border-slate-200 p-2 font-bold">Tuần {w.week}</td>
                    <td className="border border-slate-200 p-2 font-mono text-[11px]">
                      {w.startIso.slice(5)}→{w.endIso.slice(5)}
                    </td>
                    <td className="border border-slate-200 p-2 text-center font-bold">{w.mins}p</td>
                    <td className="border border-slate-200 p-2 text-center font-bold">
                      {w.streakDays}/{w.plannedDays}
                    </td>
                    <td className="border border-slate-200 p-2 text-center">{Math.round(w.recallPct * 100)}%</td>
                    <td className="border border-slate-200 p-2 text-center">{Math.round(w.lisAvg * 100)}%</td>
                    <td className="border border-slate-200 p-2 text-center">{Math.round(w.rdgAvg * 100)}%</td>
                    <td className="border border-slate-200 p-2 text-center">{Math.round(w.grmAvg * 100)}%</td>
                    <td className="border border-slate-200 p-2 text-center">{w.errors}</td>
                    <td className="border border-slate-200 p-2 text-slate-700">{w.autoGoal}</td>
                    <td className="border border-slate-200 p-1.5">
                      <input
                        type="text"
                        placeholder="Ghi chú tuần..."
                        value={state.weeklyNotes[w.week] || ''}
                        onChange={(e) => onUpdateWeeklyNote(w.week, e.target.value)}
                        className="w-40 rounded border border-amber-300 bg-amber-50/50 px-2 py-1 text-xs"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: VERIFIED REFERENCES & TRANSPARENCY ==================== */}
      {tab === 'refs' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-emerald-700" />
              13 Nguồn Tham Khảo Chính Thống (Có URL &amp; Ngày Truy Cập)
            </h2>
            <div className="space-y-2">
              {CURRICULUM_DATA.references.map((ref) => (
                <div key={ref.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-slate-900 px-2 py-0.5 font-bold text-white">#{ref.id}</span>
                      <span className="rounded bg-teal-50 px-2 py-0.5 font-bold text-teal-900">{ref.group}</span>
                      <strong className="text-sm text-slate-900">{ref.name}</strong>
                    </div>
                    <span className="text-slate-500">
                      {ref.status} · Truy cập {ref.accessDate}
                    </span>
                  </div>
                  <div className="mt-1 text-slate-700">
                    <strong>Loại Audio/Nội dung:</strong> {ref.audioType} · <strong>Cách dùng:</strong> {ref.usage}
                  </div>
                  {ref.url.startsWith('http') && (
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-bold text-sky-700 hover:underline"
                    >
                      <span>{ref.url}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4 shadow-sm">
            <h2 className="mb-3 text-base font-extrabold text-amber-950">
              Công bố Minh bạch Bắt buộc (Kiểm chứng, Audio &amp; Giới hạn Thi thử)
            </h2>
            <div className="space-y-2.5">
              {CURRICULUM_DATA.disclosures.map((d) => (
                <div key={d.title} className="rounded-xl border border-amber-200 bg-white p-3 text-xs leading-relaxed">
                  <div className="font-bold text-slate-900">{d.title}</div>
                  <p className="mt-1 text-slate-700">{d.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
