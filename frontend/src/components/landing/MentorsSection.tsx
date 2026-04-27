import { SectionHeading } from './FeaturesSection';
import { mentors } from '../../data/mentors';
import MentorAvatar from '../mentor/MentorAvatar';

export default function MentorsSection() {
  return (
    <section className="relative px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Mentors"
          title="Pick the trader who teaches the way you want to trade."
          body="Each mentor brings a style, a roster of strategies, and 15–20 graded exercises per strategy. Switch any time."
        />
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {mentors.map((m) => (
            <div key={m.id} className="scroll-fade glass p-5 text-center">
              <MentorAvatar mentor={m} className="mx-auto mb-4 h-20 w-20" />
              <h3 className="font-display text-lg font-semibold">{m.name}</h3>
              <div className="mt-1 text-xs uppercase tracking-widest text-nebula-cyan">
                {m.style}
              </div>
              <p className="mt-3 text-sm text-slate-400">{m.tagline}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-1">
                {m.strategies.slice(0, 3).map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
