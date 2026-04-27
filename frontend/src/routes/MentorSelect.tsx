import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthShell from '../components/layout/AuthShell';
import MentorAvatar from '../components/mentor/MentorAvatar';
import { mentors } from '../data/mentors';
import { useAuth } from '../lib/auth';

export default function MentorSelect() {
  const nav = useNavigate();
  const updateUser = useAuth((s) => s.updateUser);
  const [picked, setPicked] = useState<string | null>(null);

  function commit() {
    if (!picked) return;
    updateUser({ mentorId: picked });
    nav('/training');
  }

  return (
    <AuthShell
      title="Pick your mentor"
      subtitle="Each mentor brings a style and a graded path. You can switch any time from /profile."
    >
      <div className="grid max-h-[55vh] gap-3 overflow-y-auto pr-1">
        {mentors.map((m) => {
          const active = picked === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setPicked(m.id)}
              className={`flex items-start gap-4 rounded-xl border p-4 text-left transition ${
                active
                  ? 'border-nebula-cyan/70 bg-nebula-cyan/5'
                  : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
              }`}
            >
              <MentorAvatar mentor={m} className="h-14 w-14 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between">
                  <div className="font-display text-base font-semibold">{m.name}</div>
                  <div className="text-[10px] uppercase tracking-widest text-nebula-cyan">{m.style}</div>
                </div>
                <div className="mt-1 text-sm text-slate-300">{m.tagline}</div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {m.strategies.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-400"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>
      <button
        disabled={!picked}
        onClick={commit}
        className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-40"
      >
        {picked ? 'Start training' : 'Pick a mentor to continue'}
      </button>
    </AuthShell>
  );
}
