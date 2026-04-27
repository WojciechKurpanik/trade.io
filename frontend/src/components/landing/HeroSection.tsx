import { Link } from 'react-router-dom';

export default function HeroSection() {
  return (
    <section className="relative flex min-h-[88vh] flex-col items-center justify-center px-6 pb-24 pt-8 text-center">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-nebula-cyan animate-fade-up [@media(min-height:900px)]:mb-6">
        <span className="h-2 w-2 rounded-full bg-nebula-cyan animate-twinkle" />
        Train. Don't gamble.
      </div>

      <h1 className="max-w-4xl bg-gradient-to-b from-white to-slate-300 bg-clip-text font-display text-4xl font-bold leading-tight text-transparent sm:text-5xl md:text-6xl animate-fade-up [@media(min-height:900px)]:lg:text-7xl">
        Learn the markets <br />
        <span className="bg-gradient-to-r from-nebula-cyan via-nebula-pink to-nebula-purple bg-clip-text text-transparent">
          before they teach you.
        </span>
      </h1>

      <p
        className="mt-4 max-w-2xl text-base text-slate-300 animate-fade-up sm:text-lg [@media(min-height:900px)]:mt-6"
        style={{ animationDelay: '0.15s' }}
      >
        Practice reading charts, drawing trendlines, spotting FVGs and Head &
        Shoulders, placing stop-losses and take-profits — on real historical
        data and live feeds, with artificial money pegged 1:1 to USD.
      </p>

      <div
        className="mt-6 flex flex-col items-center gap-4 animate-fade-up sm:flex-row [@media(min-height:900px)]:mt-10"
        style={{ animationDelay: '0.3s' }}
      >
        <Link to="/signup" className="btn-primary text-lg">
          Join Us — it's free
        </Link>
        <a href="#why" className="btn-ghost">
          Why train first?
        </a>
      </div>

      <div
        className="mt-8 grid grid-cols-3 gap-6 text-center text-xs text-slate-400 animate-fade-up sm:gap-16 [@media(min-height:900px)]:mt-16"
        style={{ animationDelay: '0.45s' }}
      >
        <Stat value="$100" label="starting balance" />
        <Stat value="0" label="real dollars at risk" />
        <Stat value="∞" label="lessons learned" />
      </div>

      <ScrollHint />
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-3xl font-bold text-white">{value}</div>
      <div className="mt-1 uppercase tracking-widest">{label}</div>
    </div>
  );
}

function ScrollHint() {
  return (
    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-xs text-slate-500">
      <div className="flex flex-col items-center gap-2">
        <span className="uppercase tracking-[0.3em]">scroll</span>
        <span className="block h-8 w-[1px] animate-pulse bg-gradient-to-b from-slate-500 to-transparent" />
      </div>
    </div>
  );
}
