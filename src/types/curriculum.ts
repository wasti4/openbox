export type LanguageCode = 'en' | 'ru' | 'zh' | 'es' | 'ja';
export type AudienceTier = 'beginner' | 'practitioner' | 'advanced';
export type ActId = 'act1' | 'act2' | 'act3' | 'act4' | 'act5';
export type ChapterId =
  | 'ch01'
  | 'ch02'
  | 'ch03'
  | 'ch04'
  | 'ch05'
  | 'ch06'
  | 'ch07'
  | 'ch08'
  | 'ch09'
  | 'ch10'
  | 'ch11'
  | 'ch12'
  | 'ch13'
  | 'ch14';

export type ExperienceLevel = 'zero' | 'daily' | 'builder' | 'architect';
export type GoalId = 'foundations' | 'architecture' | 'inference' | 'context_rag' | 'agents' | 'production';
export type KnownTopicId =
  | 'ml_basics'
  | 'tokens_emb'
  | 'transformers'
  | 'inference_hw'
  | 'context_rag'
  | 'agents_mcp'
  | 'prod_evals';

export type ChapterTrackStatus = 'priority' | 'known' | 'core';

export interface LearnerProfile {
  calibrated: boolean;
  experience: ExperienceLevel;
  goals: GoalId[];
  knownTopics: KnownTopicId[];
  trackOnly: boolean;
}

export type SurfacePolarity = 'dark' | 'carbon' | 'light';

export type TieredText = Record<AudienceTier, string>;

export interface LanguageMeta {
  code: LanguageCode;
  nativeName: string;
  shortLabel: string;
  greeting: string;
}

export interface ChapterMeta {
  id: ChapterId;
  num: string;
  actId: ActId;
  polarity: SurfacePolarity;
  termIds: string[];
}

export interface ActMeta {
  id: ActId;
  roman: string;
  chapters: ChapterId[];
}

export interface ChapterBeat {
  id: string;
  indexLabel: string;
  title: string;
  body: TieredText;
  callout: {
    label: TieredText;
    text: TieredText;
    snippet?: string;
  };
}

export interface BeforeAfterCase {
  title: string;
  scenario: TieredText;
  before: TieredText;
  after: TieredText;
  deltaBadge: string;
}

export interface TieredQuestion {
  question: string;
  options: [string, string, string];
  correctIndex: number;
}

export interface TieredChallengeData {
  tag: string;
  byTier: Record<AudienceTier, TieredQuestion>;
  explanationCorrect: TieredText;
  explanationWrong: TieredText;
}

export interface ChallengeData {
  tag: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanationCorrect: TieredText;
  explanationWrong: TieredText;
}

export interface GlossaryEntry {
  id: string;
  group: ActId;
  chapterId: ChapterId;
  term: string;
  simple: string;
  technical: string;
  microExample: string;
}

export interface ChapterContent {
  id: ChapterId;
  num: string;
  eyebrow: string;
  title: string;
  subtitle: TieredText;
  keyTakeaways: [TieredText, TieredText, TieredText];
  beats: ChapterBeat[];
  caseStudy: BeforeAfterCase;
  labTitle: string;
  labBadge: string;
  labSubtitle: TieredText;
  challenge: ChallengeData;
}
