export default function Footer() {
  return (
    <footer className="relative border-t border-white/5 bg-sky-900/40 backdrop-blur">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-display text-lg font-semibold">
            <span className="text-star">★</span> trade.io
          </div>
          <p className="mt-3 text-sm text-slate-400">
            A simulator for traders who would rather make beginner mistakes for free.
          </p>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-slate-500">About us</div>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>What we do</li>
            <li>Our mission</li>
            <li>How simulation differs from a real broker</li>
          </ul>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-slate-500">Privacy & data</div>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>What we store</li>
            <li>What we never store</li>
            <li>How to delete your account</li>
          </ul>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-slate-500">Contact</div>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>
              <a
                href="mailto:hello@trade.io"
                className="hover:text-nebula-cyan"
              >
                @ hello@trade.io
              </a>
            </li>
            <li className="text-slate-500">Built by Wojciech Kurpanik</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 px-6 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} trade.io · Educational simulator. Not investment advice.
      </div>
    </footer>
  );
}
