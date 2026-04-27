import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { mentors } from '../data/mentors';
import MentorAvatar from '../components/mentor/MentorAvatar';

export default function Profile() {
  const user = useAuth((s) => s.user);
  const updateUser = useAuth((s) => s.updateUser);
  const [editName, setEditName] = useState(user?.displayName ?? '');

  if (!user) return null;

  const mentor = mentors.find((m) => m.id === user.mentorId);

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="mb-6 font-display text-3xl">Profile</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="glass p-6">
          <h2 className="font-display text-lg">Account</h2>
          <div className="mt-4 space-y-3 text-sm">
            <Field label="Email">{user.email}</Field>
            <label className="block">
              <div className="text-xs uppercase tracking-widest text-slate-500">Display name</div>
              <div className="mt-1 flex gap-2">
                <input
                  className="flex-1 rounded border border-white/10 bg-white/5 px-3 py-1.5"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
                <button
                  className="rounded border border-white/10 bg-white/5 px-3 py-1.5 text-xs hover:bg-white/10"
                  onClick={() => updateUser({ displayName: editName })}
                >
                  Save
                </button>
              </div>
            </label>
            <Field label="Knowledge level">
              <span className="capitalize">{user.knowledgeLevel ?? '—'}</span>
              <Link
                to="/assessment"
                className="ml-3 text-[11px] text-nebula-cyan hover:underline"
              >
                Retake
              </Link>
            </Field>
            <Field label="Risk profile">
              <span className="capitalize">{user.riskProfile ?? '—'}</span>
            </Field>
            <Field label="Tier">
              <span className="capitalize">{user.tier}</span>
            </Field>
            <Field label="Artificial balance">
              <span className="font-mono text-emerald-400">
                ${user.balance.toFixed(2)}
              </span>
            </Field>
          </div>
        </div>

        <div className="glass p-6">
          <h2 className="font-display text-lg">Mentor</h2>
          {mentor ? (
            <div className="mt-4 flex items-start gap-4">
              <MentorAvatar mentor={mentor} className="h-14 w-14 shrink-0" />
              <div>
                <div className="font-display font-semibold">{mentor.name}</div>
                <div className="text-xs uppercase tracking-widest text-nebula-cyan">{mentor.style}</div>
                <p className="mt-1 text-sm text-slate-400">{mentor.bio}</p>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-400">No mentor selected yet.</p>
          )}
          <Link
            to="/mentor-select"
            className="mt-4 inline-block rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs hover:bg-white/10"
          >
            {mentor ? 'Switch mentor' : 'Pick a mentor'}
          </Link>
        </div>

        <div className="glass p-6 md:col-span-2">
          <h2 className="font-display text-lg">Subscription & credits</h2>
          <p className="mt-2 text-sm text-slate-400">
            Upgrade for AI-powered coaching, larger monthly activity bonuses,
            and discounted artificial-credit purchases.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <button className="rounded-full border border-white/10 bg-white/5 px-3 py-1 hover:bg-white/10">
              Manage plan
            </button>
            <button className="rounded-full border border-white/10 bg-white/5 px-3 py-1 hover:bg-white/10">
              Buy artificial credits
            </button>
            <button className="rounded-full border border-white/10 bg-white/5 px-3 py-1 hover:bg-white/10">
              Billing history
            </button>
          </div>
        </div>

        <div className="glass p-6 md:col-span-2">
          <h2 className="font-display text-lg">Privacy & data</h2>
          <ul className="mt-3 space-y-1 text-sm text-slate-400">
            <li>• Your trades and progress are stored against your account in Azure.</li>
            <li>• We do not sell or share your activity with third parties.</li>
            <li>• You can request a full export or deletion any time from this page.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-slate-500">{label}</div>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}
