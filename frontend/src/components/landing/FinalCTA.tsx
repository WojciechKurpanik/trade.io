import { Link } from 'react-router-dom';

export default function FinalCTA() {
  return (
    <section className="relative px-6 py-32">
      <div className="mx-auto max-w-3xl text-center">
        <div className="scroll-fade">
          <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
            Your first real trade should not be your{' '}
            <span className="bg-gradient-to-r from-nebula-cyan to-nebula-pink bg-clip-text text-transparent">
              first trade.
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-slate-400">
            Join free. Start with $100 of artificial capital, take the
            assessment, pick a mentor, and put the screen-time in before the
            stakes are.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/signup" className="btn-primary text-lg">
              Join Us
            </Link>
            <Link to="/login" className="btn-ghost">
              I already have an account
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
