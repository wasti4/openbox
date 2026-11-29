import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AudienceTier, ChapterContent, ChapterId } from '../types/curriculum';
import { LabStrings } from '../types/locale';
import { GradientDescent3DLab } from '../labs/GradientDescent3DLab';
import { EmbeddingNebulaLab } from '../labs/EmbeddingNebulaLab';

const TransformerAttentionLab = lazy(() =>
  import('../labs/TransformerAttentionLab').then((m) => ({ default: m.TransformerAttentionLab }))
);
const InferencePhysicsLab = lazy(() =>
  import('../labs/InferencePhysicsLab').then((m) => ({ default: m.InferencePhysicsLab }))
);
const ContextPipeLab = lazy(() =>
  import('../labs/ContextPipeLab').then((m) => ({ default: m.ContextPipeLab }))
);
const HybridRagLab = lazy(() =>
  import('../labs/HybridRagLab').then((m) => ({ default: m.HybridRagLab }))
);
const ReasoningTreeLab = lazy(() =>
  import('../labs/ReasoningTreeLab').then((m) => ({ default: m.ReasoningTreeLab }))
);
const AgentLoopV2Lab = lazy(() =>
  import('../labs/AgentLoopV2Lab').then((m) => ({ default: m.AgentLoopV2Lab }))
);
const McpWireLab = lazy(() =>
  import('../labs/McpWireLab').then((m) => ({ default: m.McpWireLab }))
);
const HarnessChaosLab = lazy(() =>
  import('../labs/HarnessChaosLab').then((m) => ({ default: m.HarnessChaosLab }))
);
const EvalMatrixLab = lazy(() =>
  import('../labs/EvalMatrixLab').then((m) => ({ default: m.EvalMatrixLab }))
);
const MultiAgentSwarmLab = lazy(() =>
  import('../labs/MultiAgentSwarmLab').then((m) => ({ default: m.MultiAgentSwarmLab }))
);
const MultimodalDiffusionLab = lazy(() =>
  import('../labs/MultimodalDiffusionLab').then((m) => ({ default: m.MultimodalDiffusionLab }))
);
const MemoryArchitectureLab = lazy(() =>
  import('../labs/MemoryArchitectureLab').then((m) => ({ default: m.MemoryArchitectureLab }))
);

interface LabStageProps {
  chapterId: ChapterId;
  chapter: ChapterContent;
  labs: LabStrings;
  tier: AudienceTier;
}

const LabFallback: React.FC = () => (
  <div
    className="lab-shell"
    style={{
      minHeight: 360,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--fg-muted)', letterSpacing: '0.16em' }}>
      INITIALIZING INTERACTIVE SIMULATION...
    </span>
  </div>
);

export const LabStage: React.FC<LabStageProps> = React.memo(({ chapterId, chapter, labs, tier }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shouldMount, setShouldMount] = useState(chapterId === 'ch01');

  useEffect(() => {
    if (shouldMount) return;
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldMount(true);
          io.disconnect();
        }
      },
      { rootMargin: '650px 0px', threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shouldMount]);

  const renderLab = () => {
    switch (chapterId) {
      case 'ch01':
        return <GradientDescent3DLab t={labs.ch01} common={labs.common} tier={tier} />;
      case 'ch02':
        return <EmbeddingNebulaLab t={labs.ch02} common={labs.common} tier={tier} />;
      case 'ch03':
        return <TransformerAttentionLab t={labs.ch03} tier={tier} />;
      case 'ch04':
        return <InferencePhysicsLab t={labs.ch04} tier={tier} />;
      case 'ch05':
        return <ContextPipeLab t={labs.ch05} common={labs.common} tier={tier} />;
      case 'ch06':
        return <HybridRagLab t={labs.ch06} tier={tier} />;
      case 'ch07':
        return <ReasoningTreeLab t={labs.ch07} tier={tier} />;
      case 'ch08':
        return <AgentLoopV2Lab t={labs.ch08} common={labs.common} tier={tier} />;
      case 'ch09':
        return <McpWireLab t={labs.ch09} tier={tier} />;
      case 'ch10':
        return <HarnessChaosLab t={labs.ch10} tier={tier} />;
      case 'ch11':
        return <EvalMatrixLab t={labs.ch11} tier={tier} />;
      case 'ch12':
        return <MultiAgentSwarmLab t={labs.ch12} tier={tier} />;
      case 'ch13':
        return <MultimodalDiffusionLab t={labs.ch13} tier={tier} />;
      case 'ch14':
        return <MemoryArchitectureLab t={labs.ch14} tier={tier} />;
    }
  };

  return (
    <div ref={containerRef} style={{ margin: '24px 0 32px' }}>
      <div style={{ marginBottom: 14 }}>
        <div className="mono" style={{ fontSize: '0.68rem', letterSpacing: '0.16em', color: 'var(--fg-muted)' }}>
          {chapter.labBadge}
        </div>
        <h3 className="display-md" style={{ marginTop: 4, marginBottom: 6 }}>
          {chapter.labTitle}
        </h3>
        <p style={{ fontSize: '0.92rem', color: 'var(--fg-soft)', maxWidth: '68ch' }}>
          {chapter.labSubtitle[tier]}
        </p>
      </div>
      {shouldMount ? <Suspense fallback={<LabFallback />}>{renderLab()}</Suspense> : <LabFallback />}
    </div>
  );
});
