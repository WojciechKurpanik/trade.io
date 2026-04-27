import { Link } from 'react-router-dom';
import StarField from '../landing/StarField';
import DisclaimerBanner from './DisclaimerBanner';

interface Props {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Centered card layout reused by Login, Signup, Assessment, MentorSelect.
 */
export default function AuthShell({ title, subtitle, children, footer }: Props) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <StarField density={0.6} />
      <DisclaimerBanner />
      <div className="flex min-h-[calc(100vh-40px)] flex-col items-center justify-center px-4 py-12">
        <Link
          to="/"
          className="mb-8 flex items-center gap-2 font-display text-2xl font-semibold"
        >
          <span className="text-star animate-twinkle">★</span> trade.io
        </Link>
        <div className="glass w-full max-w-md p-8 shadow-2xl shadow-sky-950/50">
          <h1 className="font-display text-2xl font-bold">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <div className="mt-6 text-sm text-slate-400">{footer}</div>}
      </div>
    </div>
  );
}
