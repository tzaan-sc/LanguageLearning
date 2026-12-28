export type PageId =
  | 'today'
  | 'foundation'
  | 'diagnostic'
  | 'roadmap'
  | 'vocab'
  | 'grammar'
  | 'listening_reading'
  | 'practice_mock'
  | 'errors_adaptive'
  | 'analytics';

export type TaskStatus = 'Chưa bắt đầu' | 'Đang thực hiện' | 'Hoàn thành' | 'Cần học lại';
export type SrsResult = 'Chưa ôn' | 'Nhớ ngay' | 'Nhớ sau gợi ý' | 'Không nhớ';
export type MasteryStatus = 'New' | 'Learning' | 'Reviewing' | 'Mastered' | 'Relearning';
export type GrammarStatus = 'Chưa học' | 'Đang học' | 'Hoàn thành' | 'Cần ôn lại';
export type ReadingStatus = 'Chưa làm' | 'Đang thực hiện' | 'Hoàn thành' | 'Cần làm lại';
export type ErrorCategory =
  | 'Thiếu từ vựng'
  | 'Sai từ loại'
  | 'Sai ngữ pháp'
  | 'Không hiểu ngữ cảnh'
  | 'Không nhận ra âm'
  | 'Không hiểu Paraphrasing'
  | 'Đọc không tìm được thông tin'
  | 'Thiếu thời gian'
  | 'Suy đoán sai';
export type ErrorFixStatus = 'Chưa sửa' | 'Đang ôn lại' | 'Đã khắc phục' | 'Lặp lại';
export type PartName = 'Foundation' | 'Part 1' | 'Part 2' | 'Part 3' | 'Part 4' | 'Part 5' | 'Part 6' | 'Part 7';

export interface UserConfig {
  name: string;
  startDate: string; // YYYY-MM-DD
  targetTotal: number;
  targetListening: number;
  targetReading: number;
  dailyTargetMinutes: number;
  streakThresholdMinutes: number;
  preferredAccent: 'US' | 'UK';
  ttsRate: number;
}

export interface DailyMissionEntry {
  actualMinutes: number;
  plannedRest: boolean;
  isMakeup: boolean;
  tasks: [TaskStatus, TaskStatus, TaskStatus, TaskStatus, TaskStatus, TaskStatus, TaskStatus];
  notes: string;
}

export interface VocabReviewEntry {
  learnedFirstTime: boolean;
  srs: [SrsResult, SrsResult, SrsResult, SrsResult, SrsResult]; // D+1, D+3, D+7, D+14, D+30
  lastReviewedIso?: string;
  notes: string;
}

export interface GrammarProgressEntry {
  status: GrammarStatus;
  answers: Record<number, string>;
  scorePct: number | null;
}

export interface ListeningProgressEntry {
  steps: [boolean, boolean, boolean, boolean]; // B1, B2, B3, B4 Shadowing
  answers: Record<number, string>;
  scorePct: number | null;
  errorType: string;
  dictationNotes: string;
}

export interface ReadingProgressEntry {
  status: ReadingStatus;
  actualMinutes: number | null;
  answers: Record<number, string>;
  scorePct: number | null;
}

export interface QuestionAttempt {
  choice: string; // 'A'|'B'|'C'|'D'
  actualSec?: number;
  flagged?: boolean;
}

export interface ErrorEntry {
  id: string;
  date: string; // YYYY-MM-DD
  questionRef: string;
  part: PartName;
  chosen: string;
  correct: string;
  category: ErrorCategory;
  knowledge: string;
  explanation: string;
  fixPlan: string;
  reviewDate: string; // YYYY-MM-DD (+3d)
  status: ErrorFixStatus;
}

export interface AppState {
  config: UserConfig;
  dailyMissions: Record<number, DailyMissionEntry>; // 1..90
  diagnosticAnswers: Record<string, QuestionAttempt>; // D01..D40
  vocabReviews: Record<string, VocabReviewEntry>; // VOC001..VOC360
  grammarProgress: Record<string, GrammarProgressEntry>; // GRM01..GRM42
  listeningProgress: Record<string, ListeningProgressEntry>; // LIS01..LIS36
  readingProgress: Record<string, ReadingProgressEntry>; // RDG01..RDG30
  qbankAttempts: Record<string, QuestionAttempt>; // QBK001..QBK140
  testAttempts: Record<string, QuestionAttempt>; // T10_01..M90_R200
  testCompletedTimes: Record<string, number>; // testId -> seconds taken
  errors: ErrorEntry[];
  weeklyNotes: Record<number, string>; // 1..13
}

// Static JSON dataset shapes
export interface CurriculumDay {
  day: number;
  phase: string;
  topic: string;
  objective: string;
  alloc: {
    vocabReview: number;
    vocabNew: number;
    grammar: number;
    listening: number;
    reading: number;
    reviewError: number;
    total: number;
  };
  linkedCodes: string;
  linked: {
    voc: string[];
    grm: string[];
    lis: string[];
    rdg: string[];
    qbk: string[];
    tests: string[];
  };
  stepsDetail: string;
  materials: string;
  output: string;
  criteria: string;
  milestone: string;
}

export interface ParsedChoice {
  label: string;
  text: string;
}

export interface ParsedAudioMeta {
  mode: 'part1_photo' | 'part2_audio' | 'part34_audio' | 'tts_prompt' | 'reading_passage' | 'reading_plain';
  photoDesc: string;
  ttsTranscript: string;
  passageType: string;
  passageText: string;
  printedQuestion: string;
  sharedRefId: string | null;
  rawPrompt: string;
}

export interface VocabItem {
  id: string;
  day: number;
  phase: string;
  topic: string;
  word: string;
  ipa: string;
  pos: string;
  meaning: string;
  wordFamily: string;
  collocations: string;
  synonyms: string;
  antonyms: string;
  exampleEn: string;
  exampleVi: string;
  toeicContext: string;
  usageNotes: string;
  priority: string;
}

export interface GrammarSubQuiz {
  num: number;
  question: string;
  choices: ParsedChoice[];
  answer: string;
}

export interface GrammarLesson {
  id: string;
  phase: string;
  title: string;
  definition: string;
  formula: string;
  position: string;
  usage: string;
  signals: string;
  exampleEn: string;
  exampleVi: string;
  sentenceAnalysis: string;
  commonMistakes: string;
  comparison: string;
  practice: string;
  answer: string;
  quizItems: GrammarSubQuiz[];
  explanation: string;
  difficulty: string;
  day: number;
}

export interface ListeningSubQuiz {
  num: number;
  promptAudio?: string;
  question: string;
  choices: ParsedChoice[];
  answer: string;
  hideChoicesUntilReveal: boolean;
}

export interface ListeningLesson {
  id: string;
  day: number;
  part: string;
  topic: string;
  goal: string;
  keywords: string;
  audioType: string;
  officialUrl: string;
  photoDesc: string;
  transcript: string;
  questions: string;
  answer: string;
  quizItems: ListeningSubQuiz[];
  explanation: string;
  mins: number;
  level: string;
}

export interface ReadingSubQuiz {
  num: number;
  question: string;
  choices: ParsedChoice[];
  answer: string;
}

export interface ReadingLesson {
  id: string;
  day: number;
  part: string;
  topic: string;
  difficulty: string;
  passage: string;
  vocab: string;
  grammar: string;
  questions: string;
  choices: string;
  answer: string;
  quizItems: ReadingSubQuiz[];
  explanation: string;
  evidence: string;
  skill: string;
  targetMins: number;
}

export interface MCQQuestion {
  id: string;
  testId?: string;
  day?: number;
  section?: string;
  skill: string;
  part?: string;
  qtype?: string;
  difficulty?: string;
  cefr?: string;
  prompt: string;
  parsed?: ParsedAudioMeta;
  audio?: ParsedAudioMeta;
  choicesRaw: string;
  choices: ParsedChoice[];
  answer: string;
  explanation: string;
  knowledge?: string;
  trap?: string;
  targetSec: number;
  source?: string;
}

export interface TestMeta {
  id: string;
  day: number;
  name: string;
  totalQuestions: number;
  timeLimitMins: number;
  targetPct: number;
  note: string;
}
