import curriculumRaw from './curriculum.json';
import diagnosticRaw from './diagnostic.json';
import vocabRaw from './vocab.json';
import grammarRaw from './grammar.json';
import listeningReadingRaw from './listening_reading.json';
import qbankRaw from './qbank.json';
import testsRaw from './tests.json';

import type {
  CurriculumDay,
  GrammarLesson,
  ListeningLesson,
  MCQQuestion,
  ReadingLesson,
  TestMeta,
  UserConfig,
  VocabItem,
} from '../types/learning';

export interface EtsFormatRow {
  skill: string;
  part: string;
  officialName: string;
  questions: number;
  choices: string;
  timing: string;
  description: string;
  beginnerStrategy: string;
}

export interface CefrRow {
  level: string;
  name: string;
  minListening: string;
  minReading: string;
  minTotal: string;
  description: string;
}

export interface PartGuide {
  part: string;
  structure: string;
  questionTypes: string;
  skills: string;
  knowledge: string;
  strategy: string;
  keywords: string;
  traps: string;
  example: string;
  timing: string;
}

export interface ReferenceItem {
  id: number;
  group: string;
  name: string;
  url: string;
  accessDate: string;
  status: string;
  audioType: string;
  usage: string;
}

export const CURRICULUM_DATA = curriculumRaw as {
  profileDefault: Omit<UserConfig, 'preferredAccent' | 'ttsRate'>;
  days: CurriculumDay[];
  partGuides: PartGuide[];
  etsFormat: EtsFormatRow[];
  cefrMapping: CefrRow[];
  threeGroupDistinction: { group: string; content: string; note: string }[];
  references: ReferenceItem[];
  disclosures: { title: string; body: string }[];
};

export const DIAGNOSTIC_QS = diagnosticRaw as MCQQuestion[];
export const VOCAB_ITEMS = vocabRaw as VocabItem[];
export const GRAMMAR_LESSONS = grammarRaw as GrammarLesson[];
export const LISTENING_LESSONS = (listeningReadingRaw as { listening: ListeningLesson[] }).listening;
export const READING_LESSONS = (listeningReadingRaw as { reading: ReadingLesson[] }).reading;
export const QBANK_QS = qbankRaw as MCQQuestion[];
export const TESTS_META = (testsRaw as { meta: TestMeta[] }).meta;
export const TEST_QUESTIONS = (testsRaw as { questions: MCQQuestion[] }).questions;
