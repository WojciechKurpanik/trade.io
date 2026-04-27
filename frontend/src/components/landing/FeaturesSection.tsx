import { ReactNode } from 'react';

const features: { icon: string; title: string; body: string }[] = [
  {
    icon: '📈',
    title: 'Real charts, real patterns',
    body:
      'Yahoo Finance OHLCV with full drawing tools — trendlines, moving averages, FVGs, support/resistance — exactly what you would use during a real session.',
  },
  {
    icon: '🤖',
    title: 'AI mentor at your shoulder',
    body:
      'Plus, Premium, and Max tiers unlock an AI agent that reviews your trades, suggests adjustments, and explains why a setup did or did not work.',
  },
  {
    icon: '🎓',
    title: 'Pick your style',
    body:
      'Choose a mentor — Position, Swing, Day trading, or Scalping — and follow a graded path of 15–20 exercises per strategy: ICT, Trend, MA, FVG, and more.',
  },
  {
    icon: '💼',
    title: 'Live portfolio simulation',
    body:
      'Buy, sell, set stop-loss and take-profit. Positions move with the real market. Your P/L updates tick by tick. No risk, real reflexes.',
  },
  {
    icon: '🌐',
    title: 'News at the right moment',
    body:
      'Catalysts shape charts. Headlines refresh on a few-minute cycle right next to the chart that just gapped on them.',
  },
  {
    icon: '🛡️',
    title: 'Built to be ignored',
    body:
      'No flashing odds, no leaderboards. Just the same screens, same buttons, same rules — practiced until they are boring.',
  },
];

export default function FeaturesSection() {
  return (
    <section id="why" className="relative px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Why train first"
          title="Most retail traders lose money. Don't be most retail traders."
          body="Train the muscle, not the wallet. trade.io gives you every tool a real broker would, with one critical difference: nothing on the line."
        />
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body?: string;
}) {
  return (
    <div className="scroll-fade text-center">
      <div className="text-xs uppercase tracking-[0.3em] text-nebula-cyan">{eyebrow}</div>
      <h2 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
        {title}
      </h2>
      {body && <p className="mx-auto mt-4 max-w-2xl text-slate-400">{body}</p>}
    </div>
  );
}

function FeatureCard({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <div className="scroll-fade glass p-6 transition hover:-translate-y-1 hover:bg-white/[0.07]">
      <div className="mb-3 text-3xl">{icon}</div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-400">{body}</p>
    </div>
  );
}
