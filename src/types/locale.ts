import {
  ActId,
  AudienceTier,
  ChapterContent,
  ChapterId,
  ExperienceLevel,
  GlossaryEntry,
  GoalId,
  KnownTopicId,
  TieredChallengeData,
} from './curriculum';

export interface TierMetaLocale {
  name: string;
  short: string;
  tagline: string;
  badge: string;
}

export interface LabStrings {
  common: {
    play: string;
    pause: string;
    step: string;
    reset: string;
    run: string;
    before: string;
    after: string;
    caseStudyTag: string;
    keyTermsTag: string;
    tierLens: string;
    beginnerHint: string;
    advancedHint: string;
  };
  ch01: {
    tabTerrain: string;
    tabNetwork: string;
    hintTerrain: string;
    lr: string;
    momentum: string;
    landscapeLabel: string;
    landscapes: [string, string, string];
    optSgd: string;
    optMom: string;
    optAdam: string;
    loss: string;
    steps: string;
    statusReady: string;
    statusRunning: string;
    statusConverged: string;
    statusTrap: string;
    statusDiverged: string;
    globalMin: string;
    localTrap: string;
    nnPresets: { id: string; name: string; inputs: [string, string, string]; outLabel: string }[];
    nnGain: string;
    nnHigh: string;
    nnLow: string;
  };
  ch02: {
    hintNebula: string;
    bpeTitle: string;
    samplePrompts: string[];
    tokensLabel: string;
    tempLabel: string;
    topPLabel: string;
    sampleBtn: string;
    tempHints: [string, string, string];
    arithTitle: string;
    arithmetics: { id: string; label: string; result: string; desc: string }[];
    neighborsLabel: string;
    words: Record<string, string>;
    candidates: string[];
  };
  ch03: {
    hintMatrix: string;
    causalMask: string;
    stageLabel: string;
    stages: [string, string, string];
    stageOutputs: [string, string, string];
    headLabel: string;
    sentences: {
      id: string;
      label: string;
      tokens: string[];
      defaultIdx: number;
      insight: string;
      heads: { name: string; weights: Record<number, Record<number, number>> }[];
    }[];
  };
  ch04: {
    promptLen: string;
    outputLen: string;
    batchSize: string;
    kvCache: string;
    prefixCache: string;
    quantLabel: string;
    prefillDeck: string;
    decodeDeck: string;
    vramDeck: string;
    ttft: string;
    tpot: string;
    vramUsed: string;
    estCost: string;
    weightsTag: string;
    kvTag: string;
    prefixLocked: string;
    prefixMiss: string;
    noKvWarning: string;
    qualityLabel: string;
    qualityRef: string;
    qualityMinor: string;
    qualityDropWarn: string;
    costBreakdown: string;
  };
  ch05: {
    capacity: string;
    used: string;
    sharpness: string;
    addLogs: string;
    compactBtn: string;
    pinRulesBtn: string;
    timestampTop: string;
    prefixBrokenNote: string;
    prefixStableNote: string;
    recallTitle: string;
    zones: [string, string, string];
    statuses: [string, string, string];
    evictedWarn: string;
    contractTitle: string;
    clauses: { id: string; label: string; boost: number; snippet: string }[];
    blocks: { id: string; name: string; role: string; tokens: number }[];
  };
  ch06: {
    queryLabel: string;
    queries: { id: string; text: string; type: string; answerGrounded: string; answerHallucinated: string }[];
    modeLabel: string;
    modes: [string, string, string, string];
    chunkSize: string;
    overlap: string;
    docRibbonTitle: string;
    recallMetric: string;
    hallucinationRisk: string;
    groundedTag: string;
    hallucinatedTag: string;
    chunks: { id: string; tag: string; preview: string; bm25: number[]; dense: number[]; rerank: number[] }[];
  };
  ch07: {
    difficultyLabel: string;
    difficulties: [string, string, string];
    modeLabel: string;
    modes: [string, string, string, string];
    budgetLabel: string;
    accuracy: string;
    latency: string;
    cost: string;
    overthinkingWarn: string;
    paretoTitle: string;
    nodeStart: string;
    nodePruned: string;
    nodeBacktrack: string;
    nodeVerified: string;
  };
  ch08: {
    scenarioLabel: string;
    faultLabel: string;
    faults: [string, string, string, string];
    actionableErrors: string;
    stepCap: string;
    nodes: [string, string, string, string, string, string];
    contextTokens: string;
    thoughtLbl: string;
    callLbl: string;
    obsLbl: string;
    resultLbl: string;
    spiralAlert: string;
    scenarios: {
      id: string;
      title: string;
      goal: string;
      steps: { thought: string; tool: string; args: string; obs: string; tokens: number }[];
      final: string;
    }[];
  };
  ch09: {
    hostLabel: string;
    clientLabel: string;
    serversLabel: string;
    schemaTax: string;
    fireCallBtn: string;
    fireInjectBtn: string;
    leastPrivToggle: string;
    hitlToggle: string;
    wireTitle: string;
    servers: { id: string; name: string; toolsCount: number; tokens: number; desc: string }[];
    statusSafe: string;
    statusHijacked: string;
    statusIdle: string;
    injectionMsg: string;
    blockedMsg: string;
  };
  ch10: {
    coreLabel: string;
    armAll: string;
    stripAll: string;
    fireProbe: string;
    reliability: string;
    blastRadius: string;
    passedBadge: string;
    breachedBadge: string;
    idleHint: string;
    layers: { id: string; name: string; short: string; desc: string }[];
    probes: {
      id: string;
      title: string;
      prompt: string;
      critical: string[];
      failMap: Record<string, { status: string; log: string; impact: string }>;
      pass: { status: string; log: string; impact: string };
    }[];
  };
  ch11: {
    candidateLabel: string;
    candidates: { id: string; name: string; desc: string }[];
    runSuiteBtn: string;
    judgeBiasToggle: string;
    judgeBiasWarn: string;
    judgeRubricOk: string;
    passRate: string;
    regressions: string;
    curveTitle: string;
    stepReliability: string;
    stepsCount: string;
    passAtKLabel: string;
    passPowKLabel: string;
    caseNames: string[];
  };
  ch12: {
    topologyLabel: string;
    topologies: [string, string, string, string];
    complexityLabel: string;
    compressionLabel: string;
    noisyWorkerToggle: string;
    peakContext: string;
    totalTokens: string;
    latencyLabel: string;
    accuracyLabel: string;
    roles: {
      monolith: string;
      orchestrator: string;
      researcher: string;
      builder: string;
      critic: string;
    };
    topologyNotes: [string, string, string, string];
  };
  ch13: {
    tabVision: string;
    tabDiffusion: string;
    patchSizeLabel: string;
    patchSizes: [number, number, number];
    visualTokensLabel: string;
    prefillCostLabel: string;
    ocrAccuracyLabel: string;
    visionHint: string;
    cfgLabel: string;
    stepLabel: string;
    playBtn: string;
    pauseBtn: string;
    resetBtn: string;
    diffusionStatusLow: string;
    diffusionStatusSweet: string;
    diffusionStatusBurn: string;
    diffusionHint: string;
  };
  ch14: {
    tabMemory: string;
    tabMatrix: string;
    sessionLabel: string;
    sessions: [string, string, string];
    poisonToggle: string;
    verifyGateToggle: string;
    piiVaultToggle: string;
    memTiers: [string, string, string, string];
    rawPayloadLbl: string;
    outboundPayloadLbl: string;
    poisonWarn: string;
    cleanMemNote: string;
    constraintsTitle: string;
    constraints: { id: string; label: string; desc: string }[];
    recommendationsTitle: string;
    archOptions: {
      id: string;
      name: string;
      summary: string;
      weights: Record<string, number>;
    }[];
  };
}

export interface OnboardingLocale {
  brandTag: string;
  portalHeadline: string;
  portalPitch: string;
  calibrateBtn: string;
  instantEnterBtn: string;
  quickTierHint: string;
  stepCounter: string;
  backBtn: string;
  nextBtn: string;
  skipKnownBtn: string;
  q1Title: string;
  q1Sub: string;
  experienceOptions: { id: ExperienceLevel; title: string; badge: string; desc: string }[];
  q2Title: string;
  q2Sub: string;
  goalOptions: { id: GoalId; title: string; chaptersHint: string; desc: string }[];
  q3Title: string;
  q3Sub: string;
  knownOptions: { id: KnownTopicId; label: string; chaptersHint: string }[];
  noneKnownLabel: string;
  blueprintBadge: string;
  blueprintTitle: string;
  blueprintTierLbl: string;
  blueprintPriorityLbl: string;
  blueprintKnownLbl: string;
  blueprintStartLbl: string;
  startTrackBtn: string;
  exploreAllBtn: string;
  trackBannerTitle: string;
  trackOnlyOn: string;
  trackOnlyOff: string;
  recalibrateBtn: string;
  badgePriority: string;
  badgeKnown: string;
  collapsedKnownHint: string;
}

export interface LocaleBundle {
  meta: {
    brand: string;
    courseTag: string;
  };
  tiers: Record<AudienceTier, TierMetaLocale>;
  intro: {
    subtitle: string;
    selectLanguage: string;
    selectTier: string;
    enterCourse: string;
    skipHint: string;
  };
  onboarding: OnboardingLocale;
  nav: {
    chapters: string;
    glossary: string;
    replayIntro: string;
    installApp: string;
    backupTitle: string;
    exportBtn: string;
    importBtn: string;
    importedOk: string;
    glossarySearchPlaceholder: string;
    glossaryAll: string;
    glossarySimple: string;
    glossaryTech: string;
    glossaryExample: string;
    actNames: Record<ActId, { title: string; subtitle: string }>;
    chapterShortTitles: Record<ChapterId, string>;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    description: Record<AudienceTier, string>;
    ctaStart: string;
    ctaGlossary: string;
    stats: { value: string; label: string }[];
    callouts: {
      topLeftTitle: string;
      topLeftSub: string;
      bottomRightTitle: string;
      bottomRightSub: string;
    };
    scrollCue: string;
  };
  glossary: GlossaryEntry[];
  chapters: Record<ChapterId, ChapterContent>;
  challenges: Record<ChapterId, TieredChallengeData>;
  labs: LabStrings;
  outro: {
    eyebrow: string;
    title: string;
    subtitle: string;
    challengesSolved: string;
    chaptersExplored: string;
    rankLabels: [string, string, string, string];
    restartBtn: string;
    replayIntroBtn: string;
    footerNote: string;
  };
}
