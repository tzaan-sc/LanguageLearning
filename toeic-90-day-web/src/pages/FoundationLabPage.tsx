import React, { useState } from 'react';
import { Award, BookMarked, CheckCircle2, Search, Sparkles, Volume2 } from 'lucide-react';
import { CURRICULUM_DATA } from '../data';
import {
  ALPHABET_26,
  IPA_44_SOUNDS,
  IRREGULAR_VERBS,
  PRONUNCIATION_RULES,
  WORD_FORMATION_SUFFIXES,
  type IpaPhoneme,
} from '../data/foundationKnowledge';
import { tts } from '../utils/tts';

interface FoundationLabPageProps {
  accent: 'US' | 'UK';
  rate: number;
  onChangeAccent: (a: 'US' | 'UK') => void;
  initialTab?: string;
}

export const FoundationLabPage: React.FC<FoundationLabPageProps> = ({
  accent,
  rate,
  onChangeAccent,
  initialTab,
}) => {
  const [tab, setTab] = useState<'ipa' | 'alphabet' | 'rules' | 'verbs' | 'ets'>(
    (initialTab as 'ipa' | 'alphabet' | 'rules' | 'verbs' | 'ets') || 'ipa'
  );
  const [selectedPhoneme, setSelectedPhoneme] = useState<IpaPhoneme>(IPA_44_SOUNDS[0]);
  const [verbQuery, setVerbQuery] = useState('');

  const speakWord = (id: string, text: string) => {
    tts.speakText(id, text, accent, rate);
  };

  const ipaGroups: { key: IpaPhoneme['group']; title: string; badge: string }[] = [
    { key: 'short_vowel', title: 'Nguyên âm đơn ngắn (7 âm)', badge: 'bg-sky-50 border-sky-200 text-sky-900' },
    { key: 'long_vowel', title: 'Nguyên âm đơn dài có dấu ː (5 âm)', badge: 'bg-indigo-50 border-indigo-200 text-indigo-900' },
    { key: 'diphthong', title: 'Nguyên âm đôi / Lướt âm (8 âm)', badge: 'bg-teal-50 border-teal-200 text-teal-900' },
    { key: 'consonant_voiceless', title: 'Phụ âm Vô thanh — Không rung cổ (9 âm)', badge: 'bg-amber-50 border-amber-200 text-amber-900' },
    { key: 'consonant_voiced', title: 'Phụ âm Hữu thanh — Rung cổ họng (8 âm)', badge: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
    { key: 'consonant_other', title: 'Phụ âm Mũi & Âm Lướt (7 âm)', badge: 'bg-slate-100 border-slate-300 text-slate-900' },
  ];

  const filteredVerbs = IRREGULAR_VERBS.filter(
    (v) =>
      v.v1.toLowerCase().includes(verbQuery.toLowerCase()) ||
      v.meaningVi.toLowerCase().includes(verbQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
            Thư viện Nền tảng Cho Người Mất Gốc (Đã xác minh British Council · Cambridge · ETS)
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            Bấm trực tiếp vào từng âm, chữ cái hoặc động từ để nghe phát âm chuẩn Anh-Mỹ / Anh-Anh ngay trên trình duyệt.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">Giọng đọc:</span>
          <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 bg-white text-xs font-bold">
            {(['US', 'UK'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => onChangeAccent(a)}
                className={`px-3 py-1.5 transition ${accent === a ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                {a === 'US' ? '🇺🇸 Anh–Mỹ' : '🇬🇧 Anh–Anh'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ipa', label: '1. Bảng 44 Âm IPA Tương tác' },
          { id: 'alphabet', label: '2. Bảng 26 Chữ Cái Alphabet' },
          { id: 'rules', label: '3. Quy tắc -s/-es, -ed, Trọng âm & Hậu tố' },
          { id: 'verbs', label: '4. 65 Động từ Bất quy tắc (Cambridge)' },
          { id: 'ets', label: '5. Chuẩn ETS TOEIC & CEFR A1–C1' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
              tab === t.id
                ? 'bg-slate-900 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: 44 IPA CHART */}
      {tab === 'ipa' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {ipaGroups.map((grp) => {
              const items = IPA_44_SOUNDS.filter((x) => x.group === grp.key);
              return (
                <div key={grp.key} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <h2 className="mb-2.5 text-sm font-bold text-slate-900">{grp.title}</h2>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                    {items.map((p) => {
                      const active = selectedPhoneme.symbol === p.symbol;
                      return (
                        <button
                          key={p.symbol}
                          type="button"
                          onClick={() => {
                            setSelectedPhoneme(p);
                            speakWord(`ipa-${p.symbol}`, p.example.split('/')[0].trim());
                          }}
                          className={`rounded-xl border p-2 text-left transition ${
                            active
                              ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                              : `${grp.badge} hover:shadow-sm`
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-ipa text-base font-extrabold">{p.symbol}</span>
                            <Volume2 className={`h-3.5 w-3.5 ${active ? 'text-teal-300' : 'opacity-60'}`} />
                          </div>
                          <div className={`mt-1 text-xs font-semibold ${active ? 'text-slate-100' : 'text-slate-800'}`}>
                            {p.example.split('/')[0].trim()}
                          </div>
                          <div className={`truncate text-[10px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                            {p.exampleVi}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Sticky Inspector Card */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                    {selectedPhoneme.groupLabel}
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-ipa text-3xl font-extrabold text-slate-900">{selectedPhoneme.symbol}</span>
                    {selectedPhoneme.usVariant && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                        US: {selectedPhoneme.usVariant}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakWord(`detail-${selectedPhoneme.symbol}`, selectedPhoneme.example.split('/')[0].trim())}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-3 py-2 text-xs font-bold text-white hover:bg-sky-800"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Nghe mẫu ({accent})</span>
                </button>
              </div>

              <div className="mt-3 space-y-3 text-sm">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-xs font-bold uppercase text-slate-500">Từ mẫu TOEIC</div>
                  <div className="mt-0.5 font-bold text-slate-900">
                    {selectedPhoneme.example} <span className="font-ipa font-normal text-slate-600">{selectedPhoneme.exampleIpa}</span>
                  </div>
                  <div className="text-xs text-slate-600">Nghĩa: {selectedPhoneme.exampleVi}</div>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase text-slate-500">Khẩu hình & Mẹo phát âm</div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">{selectedPhoneme.mouthTip}</p>
                </div>

                {selectedPhoneme.minimalPair && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-amber-900">
                      <Sparkles className="h-3.5 w-3.5" /> Cặp tối thiểu dễ nhầm khi nghe TOEIC
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        {
                          w: selectedPhoneme.minimalPair.w1,
                          ipa: selectedPhoneme.minimalPair.ipa1,
                          vi: selectedPhoneme.minimalPair.vi1,
                        },
                        {
                          w: selectedPhoneme.minimalPair.w2,
                          ipa: selectedPhoneme.minimalPair.ipa2,
                          vi: selectedPhoneme.minimalPair.vi2,
                        },
                      ].map((pair) => (
                        <button
                          key={pair.w}
                          type="button"
                          onClick={() => speakWord(`mp-${pair.w}`, pair.w)}
                          className="rounded-lg border border-amber-200 bg-white p-2 text-left hover:bg-amber-100/50"
                        >
                          <div className="flex items-center justify-between font-bold text-slate-900">
                            <span>{pair.w}</span>
                            <Volume2 className="h-3.5 w-3.5 text-sky-700" />
                          </div>
                          <div className="font-ipa text-xs text-slate-600">{pair.ipa}</div>
                          <div className="text-[11px] text-slate-500">{pair.vi}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-xl bg-sky-50 p-3 text-xs text-sky-900">
                  <strong>Khác biệt Anh-Mỹ vs Anh-Anh cần nhớ:</strong>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    <li>Anh-Mỹ đọc rõ âm /r/ cuối âm tiết (work /wɜːrk/, order /ˈɔːrdər/); Anh-Anh bỏ /r/ cuối.</li>
                    <li>Âm /ɒ/ Anh-Anh (office, stop) → Anh-Mỹ mở thành /ɑː/ hoặc /ɔː/.</li>
                    <li>Chữ a trong staff/ask: Anh-Anh đọc /ɑː/, Anh-Mỹ đọc bẹt /æ/.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 26 ALPHABET LETTERS */}
      {tab === 'alphabet' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="mb-3 text-sm text-slate-700">
            Tiếng Anh <strong>không viết sao đọc vậy</strong>. Người mất gốc cần thuộc tên gọi 26 chữ cái để nghe đánh vần tên riêng, mã phòng, mã đơn hàng trong TOEIC Part 2–4 (đặc biệt chú ý phân biệt <strong>B–P</strong>, <strong>G–J</strong>, <strong>E–I</strong>, <strong>Z: /ziː/ US vs /zed/ UK</strong>).
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7">
            {ALPHABET_26.map((a) => (
              <button
                key={a.letter}
                type="button"
                onClick={() => speakWord(`alpha-${a.letter}`, `${a.letter}. ${a.exampleWord}`)}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-left transition hover:border-sky-400 hover:bg-sky-50"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl font-extrabold text-slate-900">{a.letter}</span>
                  <Volume2 className="h-3.5 w-3.5 text-sky-700" />
                </div>
                <div className="font-ipa text-xs font-semibold text-indigo-800">{a.ipa}</div>
                <div className="text-[11px] text-slate-500">Đọc gần: {a.viHint}</div>
                <div className="mt-1 border-t border-slate-200 pt-1 text-xs font-semibold text-slate-800">
                  {a.exampleWord}
                </div>
                {a.note && <div className="mt-0.5 text-[10px] font-medium text-rose-700">{a.note}</div>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PRONUNCIATION RULES & PART 5 WORD FORMATION */}
      {tab === 'rules' && (
        <div className="space-y-4">
          {PRONUNCIATION_RULES.map((block) => (
            <div key={block.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900 sm:text-base">{block.title}</h2>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  Nguồn: {block.source}
                </span>
              </div>
              <div className="space-y-2.5">
                {block.rows.map((r) => (
                  <div key={r.case} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    <div className="font-bold text-slate-900">{r.case}</div>
                    <p className="mt-0.5 text-sm text-slate-700">{r.rule}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {r.examples.map((ex) => {
                        const cleanSpeak = ex.split('/')[0].split('->')[0].replace(/\(.*?\)/g, '').trim();
                        return (
                          <button
                            key={ex}
                            type="button"
                            onClick={() => speakWord(`rule-${ex}`, cleanSpeak)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-sky-50"
                          >
                            <Volume2 className="h-3 w-3 text-sky-700" />
                            <span>{ex}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Word Formation Suffix Matrix */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                5. Bảng Giải mã Hậu tố Từ loại (Chìa khóa Part 5 Word Form — Cambridge Grammar)
              </h2>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                Xác minh Cambridge Dictionary
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-2.5">Từ loại</th>
                    <th className="p-2.5">Đuôi (Suffix)</th>
                    <th className="p-2.5">Chức năng</th>
                    <th className="p-2.5">Ví dụ TOEIC</th>
                  </tr>
                </thead>
                <tbody>
                  {WORD_FORMATION_SUFFIXES.map((s, idx) => (
                    <tr key={idx} className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                      <td className="border border-slate-200 p-2.5 font-bold text-slate-900">{s.pos}</td>
                      <td className="border border-slate-200 p-2.5 font-mono font-bold text-indigo-800">{s.suffix}</td>
                      <td className="border border-slate-200 p-2.5 text-slate-700">
                        {s.meaningOrUsage}
                        {s.toeicTrap && (
                          <div className="mt-1 rounded bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-800">
                            {s.toeicTrap}
                          </div>
                        )}
                      </td>
                      <td className="border border-slate-200 p-2.5 text-slate-700">{s.examples.join(' · ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: IRREGULAR VERBS */}
      {tab === 'verbs' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Bảng Động từ Bất quy tắc Tần suất Cao (V1 – V2 – V3 · Cambridge Reference)
              </h2>
              <p className="text-xs text-slate-600">
                Bắt buộc cho Quá khứ đơn (V2), Hiện tại hoàn thành & Câu Bị động (be + V3). Bấm nút loa để nghe đủ 3 dạng.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={verbQuery}
                onChange={(e) => setVerbQuery(e.target.value)}
                placeholder="Tìm động từ (VD: take, viết...)"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-1.5 pl-8 pr-3 text-sm"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="p-2.5">Nghe</th>
                  <th className="p-2.5">Nguyên mẫu (V1)</th>
                  <th className="p-2.5">Quá khứ đơn (V2)</th>
                  <th className="p-2.5">Quá khứ phân từ (V3)</th>
                  <th className="p-2.5">Nghĩa tiếng Việt & Lưu ý TOEIC</th>
                </tr>
              </thead>
              <tbody>
                {filteredVerbs.map((v, idx) => (
                  <tr key={v.v1} className={idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                    <td className="border border-slate-200 p-2 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          speakWord(
                            `v-${v.v1}`,
                            `${v.v1}, ${v.v2.replace(/\(.*?\)/g, '')}, ${v.v3.replace(/\(.*?\)/g, '')}`
                          )
                        }
                        className="rounded-lg border border-sky-200 bg-sky-50 p-1.5 text-sky-700 hover:bg-sky-100"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                    <td className="border border-slate-200 p-2 font-bold text-slate-900">{v.v1}</td>
                    <td className="border border-slate-200 p-2 font-semibold text-indigo-800">{v.v2}</td>
                    <td className="border border-slate-200 p-2 font-semibold text-teal-800">{v.v3}</td>
                    <td className="border border-slate-200 p-2 text-slate-700">
                      {v.meaningVi}
                      {v.note && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-900">{v.note}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: OFFICIAL ETS TOEIC STRUCTURE & CEFR */}
      {tab === 'ets' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-slate-900">
              <Award className="h-4 w-4 text-teal-700" />
              Cấu trúc Bài thi TOEIC Listening & Reading Chính thức (Xác minh ETS 2026-12-13)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-2">Kỹ năng</th>
                    <th className="p-2">Part</th>
                    <th className="p-2">Tên ETS</th>
                    <th className="p-2 text-center">Số câu</th>
                    <th className="p-2">Thời lượng</th>
                    <th className="p-2">Chiến lược cho người mất gốc</th>
                  </tr>
                </thead>
                <tbody>
                  {CURRICULUM_DATA.etsFormat.map((row, i) => (
                    <tr key={row.part} className={i % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                      <td className="border border-slate-200 p-2 font-semibold">{row.skill}</td>
                      <td className="border border-slate-200 p-2 font-bold text-slate-900">{row.part}</td>
                      <td className="border border-slate-200 p-2">{row.officialName}</td>
                      <td className="border border-slate-200 p-2 text-center font-bold">{row.questions}</td>
                      <td className="border border-slate-200 p-2 text-xs">{row.timing}</td>
                      <td className="border border-slate-200 p-2 text-xs text-slate-700">{row.beginnerStrategy}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-900 font-bold text-white">
                    <td className="p-2" colSpan={3}>TỔNG CỘNG (Thang điểm ETS: 5–495 / kỹ năng · 10–990 tổng)</td>
                    <td className="p-2 text-center">200</td>
                    <td className="p-2" colSpan={2}>~120 phút (Listening ~45p + Reading 75p) · Equating nội bộ của ETS</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-slate-900">
              <BookMarked className="h-4 w-4 text-indigo-700" />
              Bảng Quy chiếu TOEIC Listening & Reading sang Khung CEFR (Theo ETS)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-teal-800 text-white">
                    <th className="p-2">Bậc CEFR</th>
                    <th className="p-2">Tên gọi</th>
                    <th className="p-2 text-center">Listening min</th>
                    <th className="p-2 text-center">Reading min</th>
                    <th className="p-2 text-center">Tổng min</th>
                    <th className="p-2">Mô tả & Lưu ý ETS</th>
                  </tr>
                </thead>
                <tbody>
                  {CURRICULUM_DATA.cefrMapping.map((c) => (
                    <tr key={c.level} className={c.level === 'B1' ? 'bg-teal-50/70' : 'bg-white'}>
                      <td className="border border-slate-200 p-2 font-extrabold">{c.level}</td>
                      <td className="border border-slate-200 p-2 font-semibold">{c.name}</td>
                      <td className="border border-slate-200 p-2 text-center font-mono">{c.minListening}</td>
                      <td className="border border-slate-200 p-2 text-center font-mono">{c.minReading}</td>
                      <td className="border border-slate-200 p-2 text-center font-mono font-bold">{c.minTotal}</td>
                      <td className="border border-slate-200 p-2 text-xs text-slate-700">{c.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              Phân biệt 3 nhóm chuẩn (Tránh nhầm lẫn quy chuẩn ETS)
            </h2>
            <div className="space-y-2">
              {CURRICULUM_DATA.threeGroupDistinction.map((g) => (
                <div key={g.group} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:text-sm">
                  <div className="font-bold text-slate-900">{g.group}</div>
                  <p className="mt-0.5 text-slate-700">{g.content}</p>
                  <p className="mt-1 italic text-slate-500">{g.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
