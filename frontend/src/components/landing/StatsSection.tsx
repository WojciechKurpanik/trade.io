import { SectionHeading } from './FeaturesSection';

const stats = [
  { value: '70–90%', label: 'of retail day-traders end the year unprofitable' },
  { value: '5+ years', label: 'is how long it takes most consistent traders' },
  { value: '$0', label: 'lost while you practice on trade.io' },
];

export default function StatsSection() {
  return (
    <section className="relative px-6 py-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="The reality"
          title="Real money is the worst classroom."
          body="Public studies of retail brokerage data are remarkably consistent. A simulator does not change the math, but it lets you make every beginner mistake for free."
        />
        <div className="mt-16 grid gap-8 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="scroll-fade glass p-8 text-center">
              <div className="bg-gradient-to-r from-nebula-cyan to-nebula-pink bg-clip-text font-display text-4xl font-bold text-transparent sm:text-5xl">
                {s.value}
              </div>
              <div className="mt-3 text-sm text-slate-400">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
