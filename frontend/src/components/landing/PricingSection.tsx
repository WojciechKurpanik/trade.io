import { Link } from 'react-router-dom';
import { SectionHeading } from './FeaturesSection';

interface Tier {
  id: string;
  name: string;
  price: string;
  starting: string;
  monthly: string;
  ai: string;
  discount: string;
  highlight?: boolean;
}

const tiers: Tier[] = [
  {
    id: 'basic',
    name: 'Basic',
    price: 'Free',
    starting: '$100 starting balance',
    monthly: '+$10 every month you stay active',
    ai: 'Hard-coded lessons & schemas',
    discount: '—',
  },
  {
    id: 'plus',
    name: 'Plus',
    price: '$9 / mo',
    starting: '$100 starting balance',
    monthly: '+$20 every active month',
    ai: 'AI agent · 50 queries / mo',
    discount: '2% off credit purchases',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '$24 / mo',
    starting: '$100 starting balance',
    monthly: '+$100 every active month',
    ai: 'AI agent · 250 queries / mo',
    discount: '5% off credit purchases',
    highlight: true,
  },
  {
    id: 'max',
    name: 'Max',
    price: '$59 / mo',
    starting: '$100 starting balance',
    monthly: '+$500 every active month',
    ai: 'Unlimited (1k high-end, then standard)',
    discount: '10% off credit purchases',
  },
];

export default function PricingSection() {
  return (
    <section id="pricing" className="relative px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Plans"
          title="Start free. Scale only when training pays off."
          body="Every tier is the same simulator. Higher tiers add the AI agent, larger monthly activity bonuses, and discounts on artificial-credit top-ups."
        />
        <div className="mt-16 grid gap-6 lg:grid-cols-4">
          {tiers.map((t) => (
            <TierCard key={t.id} tier={t} />
          ))}
        </div>
        <p className="mt-10 text-center text-xs text-slate-500">
          "Active month" = at least one logged-in session in the prior calendar
          month. Activity bonus drops in on the 1st.
        </p>
      </div>
    </section>
  );
}

function TierCard({ tier }: { tier: Tier }) {
  return (
    <div
      className={`scroll-fade glass relative flex flex-col p-6 ${
        tier.highlight ? 'ring-1 ring-nebula-cyan/60 shadow-2xl shadow-nebula-cyan/10' : ''
      }`}
    >
      {tier.highlight && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-nebula-cyan px-3 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-sky-950">
          Recommended
        </div>
      )}
      <h3 className="font-display text-xl font-semibold">{tier.name}</h3>
      <div className="mt-1 font-display text-3xl font-bold">{tier.price}</div>
      <ul className="mt-6 space-y-3 text-sm text-slate-300">
        <li>• {tier.starting}</li>
        <li>• {tier.monthly}</li>
        <li>• {tier.ai}</li>
        <li>• {tier.discount}</li>
      </ul>
      <Link
        to="/signup"
        className="mt-auto inline-flex justify-center rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm transition hover:bg-white/10"
      >
        Get started
      </Link>
    </div>
  );
}
