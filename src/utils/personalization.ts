import {
  AudienceTier,
  ChapterId,
  ChapterTrackStatus,
  ExperienceLevel,
  GoalId,
  KnownTopicId,
  LearnerProfile,
} from '../types/curriculum';
import { CHAPTER_IDS } from '../data/courseGraph';

export const DEFAULT_LEARNER_PROFILE: LearnerProfile = {
  calibrated: false,
  experience: 'daily',
  goals: ['foundations', 'agents'],
  knownTopics: [],
  trackOnly: false,
};

export const GOAL_TO_CHAPTERS: Record<GoalId, ChapterId[]> = {
  foundations: ['ch01', 'ch02', 'ch03'],
  architecture: ['ch03', 'ch13', 'ch14'],
  inference: ['ch04', 'ch07'],
  context_rag: ['ch05', 'ch06'],
  agents: ['ch07', 'ch08', 'ch09', 'ch14'],
  production: ['ch10', 'ch11', 'ch12', 'ch14'],
};

export const KNOWN_TO_CHAPTERS: Record<KnownTopicId, ChapterId[]> = {
  ml_basics: ['ch01'],
  tokens_emb: ['ch02'],
  transformers: ['ch03'],
  inference_hw: ['ch04', 'ch07'],
  context_rag: ['ch05', 'ch06'],
  agents_mcp: ['ch08', 'ch09', 'ch12'],
  prod_evals: ['ch10', 'ch11'],
};

export function deriveTierFromProfile(experience: ExperienceLevel, knownTopics: KnownTopicId[]): AudienceTier {
  if (experience === 'zero') return 'beginner';
  if (experience === 'daily') return knownTopics.length >= 3 ? 'practitioner' : 'beginner';
  if (experience === 'builder') return 'practitioner';
  return 'advanced';
}

export function evaluateCourseTrack(profile: LearnerProfile): {
  statusByChapter: Record<ChapterId, ChapterTrackStatus>;
  priorityChapters: ChapterId[];
  knownChapters: ChapterId[];
  firstRecommended: ChapterId;
} {
  const knownSet = new Set<ChapterId>();
  for (const k of profile.knownTopics) {
    for (const cid of KNOWN_TO_CHAPTERS[k] ?? []) {
      knownSet.add(cid);
    }
  }

  const goalSet = new Set<ChapterId>();
  for (const g of profile.goals) {
    for (const cid of GOAL_TO_CHAPTERS[g] ?? []) {
      goalSet.add(cid);
    }
  }

  const statusByChapter = {} as Record<ChapterId, ChapterTrackStatus>;
  const priorityChapters: ChapterId[] = [];
  const knownChapters: ChapterId[] = [];
  const hasExplicitGoals = profile.goals.length > 0;

  for (const cid of CHAPTER_IDS) {
    if (knownSet.has(cid)) {
      statusByChapter[cid] = 'known';
      knownChapters.push(cid);
    } else if (!hasExplicitGoals || goalSet.has(cid)) {
      statusByChapter[cid] = 'priority';
      priorityChapters.push(cid);
    } else {
      statusByChapter[cid] = 'core';
    }
  }

  const firstRecommended =
    priorityChapters[0] ?? CHAPTER_IDS.find((cid) => statusByChapter[cid] !== 'known') ?? 'ch01';

  return {
    statusByChapter,
    priorityChapters,
    knownChapters,
    firstRecommended,
  };
}
