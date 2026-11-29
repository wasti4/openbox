import { ActMeta, ChapterId, ChapterMeta } from '../types/curriculum';

export const ACTS: ActMeta[] = [
  { id: 'act1', roman: 'ACT I', chapters: ['ch01', 'ch02', 'ch03'] },
  { id: 'act2', roman: 'ACT II', chapters: ['ch04', 'ch05', 'ch06'] },
  { id: 'act3', roman: 'ACT III', chapters: ['ch07', 'ch08', 'ch09'] },
  { id: 'act4', roman: 'ACT IV', chapters: ['ch10', 'ch11', 'ch12'] },
  { id: 'act5', roman: 'ACT V', chapters: ['ch13', 'ch14'] },
];

export const CHAPTERS_META: ChapterMeta[] = [
  // ACT I
  { id: 'ch01', num: '01', actId: 'act1', polarity: 'dark', termIds: ['ml-paradigms', 'loss-function', 'gradient-descent', 'weights-parameters', 'overfitting', 'precision-recall'] },
  { id: 'ch02', num: '02', actId: 'act1', polarity: 'carbon', termIds: ['token', 'embedding', 'temperature-sampling'] },
  { id: 'ch03', num: '03', actId: 'act1', polarity: 'light', termIds: ['self-attention', 'post-training', 'moe-architecture'] },
  // ACT II
  { id: 'ch04', num: '04', actId: 'act2', polarity: 'dark', termIds: ['prefill-decode', 'kv-cache', 'quantization'] },
  { id: 'ch05', num: '05', actId: 'act2', polarity: 'carbon', termIds: ['context-rot'] },
  { id: 'ch06', num: '06', actId: 'act2', polarity: 'light', termIds: ['rag-grounding', 'hybrid-rrf-rerank', 'hallucination', 'fine-tuning-lora'] },
  // ACT III
  { id: 'ch07', num: '07', actId: 'act3', polarity: 'dark', termIds: ['test-time-compute', 'verifiable-rewards'] },
  { id: 'ch08', num: '08', actId: 'act3', polarity: 'carbon', termIds: ['react-loop', 'function-calling'] },
  { id: 'ch09', num: '09', actId: 'act3', polarity: 'light', termIds: ['mcp-protocol', 'prompt-injection'] },
  // ACT IV
  { id: 'ch10', num: '10', actId: 'act4', polarity: 'dark', termIds: ['agent-harness', 'sandbox-circuit-breaker'] },
  { id: 'ch11', num: '11', actId: 'act4', polarity: 'carbon', termIds: ['evals-golden-set', 'llm-as-a-judge', 'pass-at-k'] },
  { id: 'ch12', num: '12', actId: 'act4', polarity: 'light', termIds: ['context-isolation'] },
  // ACT V
  { id: 'ch13', num: '13', actId: 'act5', polarity: 'dark', termIds: ['vision-patches', 'diffusion-denoising'] },
  { id: 'ch14', num: '14', actId: 'act5', polarity: 'light', termIds: ['long-term-memory', 'pii-privacy'] },
];

export const CHAPTER_IDS: ChapterId[] = CHAPTERS_META.map((c) => c.id);

export const V1_TO_V2_CHAPTER_MAP: Record<string, ChapterId> = {
  ch1: 'ch01',
  ch2: 'ch02',
  ch3: 'ch05',
  ch4: 'ch08',
  ch5: 'ch10',
  ch6: 'ch12',
};

export function migrateLegacyChapterIds(ids: string[]): ChapterId[] {
  const out = new Set<ChapterId>();
  for (const id of ids) {
    if ((CHAPTER_IDS as string[]).includes(id)) {
      out.add(id as ChapterId);
    } else if (id in V1_TO_V2_CHAPTER_MAP) {
      out.add(V1_TO_V2_CHAPTER_MAP[id]);
    }
  }
  return Array.from(out);
}
