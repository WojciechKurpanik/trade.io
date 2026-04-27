import { Link } from 'react-router-dom';

/**
 * Public top navigation. Sign-in pinned top-right per spec.
 */
export default function PublicNav() {
  return (
    <nav className="sticky top-[34px] z-40 px-6 py-4 backdrop-blur-md sm:top-[36px]">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold">
          <span className="text-star animate-twinkle">★</span> trade.io
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <a href="#why" className="hidden text-slate-300 transition hover:text-white sm:inline">
            Why train
          </a>
          <a href="#pricing" className="hidden text-slate-300 transition hover:text-white sm:inline">
            Plans
          </a>
          <Link to="/login" className="btn-ghost">
            Sign in
          </Link>
        </div>
      </div>
    </nav>
  );
}
