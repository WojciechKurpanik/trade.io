import { useMemo, useState } from 'react';
import { strategies, type Difficulty } from '../data/strategies';
import { mentors } from '../data/mentors';
import { useAuth } from '../lib/auth';
import MentorAvatar from '../components/mentor/MentorAvatar';
import Select from '../components/ui/Select';

const difficulties: Difficulty[] = ['easy', 'mid', 'hard'];

/**
 * Training hub. Filtered by mentor (your current one by default) and by
 * difficulty. Each strategy card opens an exercise sequence — those screens
 * are scaffolded behind `/training/{strategyId}` in a follow-up; for now this
 * surface lists what is on offer.
 */
export default function Training() {
  const user = useAuth((s) => s.user);
  const [mentorId, setMentorId] = useState(user?.mentorId ?? mentors[0].id);
  const [diff, setDiff] = useState<Difficulty | 'all'>('all');

  const mentor = mentors.find((m) => m.id === mentorId)!;

  const filtered = useMemo(
    () =>
      strategies
        .filter((s) => s.mentorIds.includes(mentorId))
        .filter((s) => (diff === 'all' ? true : s.difficulty === diff)),
    [mentorId, diff],
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Training</h1>
          <p className="text-sm text-slate-400">
            Curated strategies and graded exercises by mentor.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">Difficulty</span>
          <button
            onClick={() => setDiff('all')}
            className={`rounded-full px-3 py-1 ${
              diff === 'all' ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5'
            }`}
          >
            All
          </button>
          {difficulties.map((d) => (
            <button
              key={d}
              onClick={() => setDiff(d)}
              className={`rounded-full px-3 py-1 capitalize ${
                diff === d ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="glass mb-6 flex items-center gap-4 p-4">
        <MentorAvatar mentor={mentor} className="h-12 w-12 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="font-display font-semibold">
            {mentor.name} · <span className="text-nebula-cyan">{mentor.style}</span>
          </div>
          <div className="truncate text-sm text-slate-400">{mentor.tagline}</div>
        </div>
        <Select
          value={mentorId}
          onChange={setMentorId}
          options={mentors.map((m) => ({ value: m.id, label: `${m.name} — ${m.style}` }))}
          ariaLabel="Pick mentor"
          className="min-w-[220px]"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s) => (
          <div key={s.id} className="glass flex flex-col p-5 transition hover:bg-white/[0.07]">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest">
              <span className="text-nebula-cyan">{s.category}</span>
              <DifficultyBadge d={s.difficulty} />
            </div>
            <h3 className="mt-1 font-display text-lg">{s.name}</h3>
            <p className="mt-2 flex-1 text-sm text-slate-400">{s.shortDesc}</p>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span>{s.exerciseCount} exercises</span>
              <button className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white hover:bg-white/10">
                Start
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="glass col-span-full p-8 text-center text-sm text-slate-500">
            No strategies match this filter for {mentor.name}. Try a different difficulty.
          </div>
        )}
      </div>
    </div>
  );
}

function DifficultyBadge({ d }: { d: Difficulty }) {
  const map = {
    easy: 'bg-bull/15 text-bull',
    mid:  'bg-amber-500/15 text-amber-300',
    hard: 'bg-bear/15 text-bear',
  } as const;
  return <span className={`rounded-full px-2 py-0.5 ${map[d]}`}>{d}</span>;
}
