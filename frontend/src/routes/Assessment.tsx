import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthShell from '../components/layout/AuthShell';
import {
  knowledgeQuestions,
  riskQuestions,
  classifyKnowledge,
} from '../data/assessment';
import { useAuth } from '../lib/auth';
import type { RiskProfile } from '../lib/auth';

type Phase = 'knowledge' | 'risk' | 'done';

export default function Assessment() {
  const nav = useNavigate();
  const updateUser = useAuth((s) => s.updateUser);

  const [phase, setPhase] = useState<Phase>('knowledge');
  const [step, setStep] = useState(0);
  const [knowledgeAnswers, setKnowledgeAnswers] = useState<number[]>([]);
  const [riskAnswers, setRiskAnswers] = useState<RiskProfile[]>([]);

  const totalKnowledge = phase === 'knowledge' ? knowledgeQuestions.length : 0;
  const totalRisk = phase === 'risk' ? riskQuestions.length : 0;

  const maxKnowledgeScore = useMemo(
    () => knowledgeQuestions.reduce((s, q) => s + Math.max(...q.options.map((o) => o.weight)), 0),
    [],
  );

  function pickKnowledge(weight: number) {
    const next = [...knowledgeAnswers, weight];
    setKnowledgeAnswers(next);
    if (step + 1 >= knowledgeQuestions.length) {
      setStep(0);
      setPhase('risk');
    } else {
      setStep(step + 1);
    }
  }

  function pickRisk(profile: RiskProfile) {
    const next = [...riskAnswers, profile];
    setRiskAnswers(next);
    if (step + 1 >= riskQuestions.length) {
      finalize(next);
    } else {
      setStep(step + 1);
    }
  }

  function finalize(risk: RiskProfile[]) {
    const score = knowledgeAnswers.reduce((s, w) => s + w, 0);
    const knowledgeLevel = classifyKnowledge(score, maxKnowledgeScore);

    // Pick whichever risk profile shows up most often.
    const counts: Record<RiskProfile, number> = { conservative: 0, balanced: 0, aggressive: 0 };
    for (const r of risk) counts[r]++;
    const riskProfile = (Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]) as RiskProfile;

    updateUser({ knowledgeLevel, riskProfile });
    setPhase('done');
    setTimeout(() => nav('/mentor-select'), 1400);
  }

  if (phase === 'done') {
    const u = useAuth.getState().user;
    return (
      <AuthShell title="All set." subtitle="Your training profile is ready.">
        <div className="space-y-2 text-sm">
          <Row label="Knowledge level" value={u?.knowledgeLevel ?? '—'} />
          <Row label="Risk profile" value={u?.riskProfile ?? '—'} />
        </div>
        <p className="mt-6 text-center text-xs text-slate-500">Loading mentor selection…</p>
      </AuthShell>
    );
  }

  if (phase === 'knowledge') {
    const q = knowledgeQuestions[step];
    return (
      <AuthShell
        title="Knowledge check"
        subtitle={`Question ${step + 1} of ${totalKnowledge}. No grade — this places you on the right path.`}
      >
        <Progress current={step} total={totalKnowledge} />
        <div className="mt-6">
          <div className="font-display text-lg leading-snug">{q.prompt}</div>
          <div className="mt-4 space-y-2">
            {q.options.map((o) => (
              <button
                key={o.label}
                onClick={() => pickKnowledge(o.weight)}
                className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-left text-sm transition hover:border-nebula-cyan/60 hover:bg-white/[0.07]"
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </AuthShell>
    );
  }

  // Risk phase
  const q = riskQuestions[step];
  return (
    <AuthShell
      title="Risk profile"
      subtitle={`Question ${step + 1} of ${totalRisk}. Shapes which strategies your mentor will suggest.`}
    >
      <Progress current={step} total={totalRisk} />
      <div className="mt-6">
        <div className="font-display text-lg leading-snug">{q.prompt}</div>
        <div className="mt-4 space-y-2">
          {q.options.map((o) => (
            <button
              key={o.label}
              onClick={() => pickRisk(o.profile)}
              className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-left text-sm transition hover:border-nebula-pink/60 hover:bg-white/[0.07]"
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}

function Progress({ current, total }: { current: number; total: number }) {
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
      <div
        className="h-full bg-gradient-to-r from-nebula-cyan to-nebula-pink transition-all"
        style={{ width: `${((current + 1) / total) * 100}%` }}
      />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.03] px-4 py-2">
      <span className="text-xs uppercase tracking-widest text-slate-400">{label}</span>
      <span className="font-mono text-sm capitalize text-nebula-cyan">{value}</span>
    </div>
  );
}
