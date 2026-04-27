import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

const navItems = [
  { to: '/home', label: 'Home' },
  { to: '/news', label: 'News' },
  { to: '/training', label: 'Training' },
];

export default function TopBar() {
  const nav = useNavigate();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);

  function onLogout() {
    logout();
    nav('/');
  }

  const initial = user?.displayName?.[0]?.toUpperCase() ?? '?';

  return (
    <header className="sticky top-[34px] z-30 border-b border-white/5 bg-sky-950/70 backdrop-blur-md sm:top-[36px]">
      <div className="relative flex h-14 items-center px-4">
        <Link
          to="/home"
          className="absolute left-4 flex items-center gap-2 font-display text-lg font-semibold"
        >
          <span className="text-star animate-twinkle">★</span> trade.io
        </Link>

        <nav className="mx-auto flex items-center gap-1">
          {navItems.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-1.5 text-sm transition ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="absolute right-4 flex items-center gap-3">
          <Balance value={user?.balance ?? 0} />
          <Link
            to="/profile"
            aria-label="Profile"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-nebula-purple to-nebula-pink font-semibold text-white ring-2 ring-white/10 transition hover:ring-nebula-cyan/50"
          >
            {initial}
          </Link>
          <button
            onClick={onLogout}
            aria-label="Log out"
            className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

function Balance({ value }: { value: number }) {
  return (
    <div className="hidden flex-col items-end leading-tight sm:flex">
      <span className="text-[10px] uppercase tracking-widest text-slate-500">Balance</span>
      <span className="font-mono text-sm text-emerald-400">
        ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </span>
    </div>
  );
}
