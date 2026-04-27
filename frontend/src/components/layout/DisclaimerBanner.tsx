/**
 * Persistent banner reminding users this is a simulated training environment
 * and that the majority of retail traders lose money. Required to render at
 * the very top of every page.
 */
export default function DisclaimerBanner() {
  return (
    <div className="sticky top-0 z-50 w-full border-b border-amber-500/30 bg-amber-500/10 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-2 text-center text-xs text-amber-100 sm:text-sm">
        <span aria-hidden>⚠️</span>
        <span>
          <strong className="font-semibold">Training app — no real money.</strong>{' '}
          Most retail traders lose money in real markets. Practice here first.
        </span>
      </div>
    </div>
  );
}
