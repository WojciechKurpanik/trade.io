import { useState } from 'react';
import type { Mentor } from '../../data/mentors';
import MentorAvatar from './MentorAvatar';

interface Props {
  mentor: Mentor;
  message: string;
  onDismiss?: () => void;
}

/**
 * Floating mentor card. Shown by training exercises mid-task to drop a hint
 * or end-of-task feedback.
 */
export default function MentorHint({ mentor, message, onDismiss }: Props) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="pointer-events-auto fixed bottom-6 right-6 z-50 flex max-w-sm gap-3 rounded-2xl border border-white/10 bg-sky-900/95 p-4 shadow-2xl shadow-sky-950/60 backdrop-blur">
      <MentorAvatar mentor={mentor} className="h-12 w-12 shrink-0 animate-glow" />
      <div className="min-w-0 flex-1 text-sm">
        <div className="flex items-center justify-between">
          <div className="font-display font-semibold">{mentor.name}</div>
          <button
            className="text-slate-400 hover:text-white"
            onClick={() => {
              setOpen(false);
              onDismiss?.();
            }}
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
        <p className="mt-1 text-slate-300">{message}</p>
      </div>
    </div>
  );
}
