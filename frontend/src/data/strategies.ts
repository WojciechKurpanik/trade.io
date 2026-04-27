export type Difficulty = 'easy' | 'mid' | 'hard';

export interface Strategy {
  id: string;
  name: string;
  shortDesc: string;
  fullDesc: string;
  difficulty: Difficulty;
  category: 'price-action' | 'pattern' | 'indicator' | 'macro' | 'orderflow';
  exerciseCount: number;
  mentorIds: string[];
}

export const strategies: Strategy[] = [
  {
    id: 'trend',
    name: 'Trend Trading',
    shortDesc: 'Buy higher highs and higher lows; sell the inverse.',
    fullDesc:
      'Identify market structure (HH/HL or LH/LL), enter on pullback into a confirmed trend, ' +
      'and ride positions until structure breaks the other way.',
    difficulty: 'easy',
    category: 'price-action',
    exerciseCount: 18,
    mentorIds: ['jon', 'anna'],
  },
  {
    id: 'ma',
    name: 'Moving Averages',
    shortDesc: 'Use EMAs/SMAs to define trend and dynamic support/resistance.',
    fullDesc:
      'Fast/slow MA crosses, the 20/50/200 EMA stack, and pullback-to-MA entries. ' +
      'Includes lessons on lag, parameter selection, and avoiding chop.',
    difficulty: 'easy',
    category: 'indicator',
    exerciseCount: 16,
    mentorIds: ['jon'],
  },
  {
    id: 'sr',
    name: 'Support & Resistance',
    shortDesc: 'Map horizontal levels where buyers and sellers historically clash.',
    fullDesc:
      'Drawing rules, breakout vs. fakeout filters, role-reversal of a broken level, ' +
      'and combining levels with confluence (Fib, MAs, time-of-day).',
    difficulty: 'easy',
    category: 'price-action',
    exerciseCount: 15,
    mentorIds: ['jon', 'mike', 'anna'],
  },
  {
    id: 'hs',
    name: 'Head & Shoulders',
    shortDesc: 'Classic reversal pattern with neckline-break confirmation.',
    fullDesc:
      'Anatomy of the pattern, neckline drawing, measured-move targets, ' +
      'and how to invalidate in real-time as opposed to in retrospect.',
    difficulty: 'mid',
    category: 'pattern',
    exerciseCount: 17,
    mentorIds: ['anna'],
  },
  {
    id: 'fvg',
    name: 'Fair Value Gap (FVG)',
    shortDesc: '3-candle imbalances that often act as magnets for price.',
    fullDesc:
      'How an FVG forms, mitigation rules, bullish vs. bearish FVGs, and combining ' +
      'with order blocks for high-probability entries.',
    difficulty: 'mid',
    category: 'price-action',
    exerciseCount: 20,
    mentorIds: ['anna', 'mike'],
  },
  {
    id: 'ict',
    name: 'ICT (Inner Circle Trader) Concepts',
    shortDesc: 'Liquidity, order blocks, breaker blocks, and time-of-day kill zones.',
    fullDesc:
      'A focused subset of ICT: external/internal liquidity sweeps, equal highs/lows, ' +
      'order blocks, and the London/New York session windows.',
    difficulty: 'hard',
    category: 'orderflow',
    exerciseCount: 22,
    mentorIds: ['mike'],
  },
  {
    id: 'vwap',
    name: 'VWAP',
    shortDesc: 'Volume-weighted average price as intraday fair value.',
    fullDesc:
      'Intraday mean reversion to VWAP, anchored VWAPs from key events, ' +
      'and using standard-deviation bands for entries and exits.',
    difficulty: 'mid',
    category: 'indicator',
    exerciseCount: 16,
    mentorIds: ['mike', 'jordan'],
  },
  {
    id: 'tape',
    name: 'Tape Reading & Order Book',
    shortDesc: 'Read print-by-print flow on illiquid moments.',
    fullDesc:
      'Aggressive vs. passive prints, absorption, spoofing tells, and choosing ' +
      'symbols whose books are thin enough to read.',
    difficulty: 'hard',
    category: 'orderflow',
    exerciseCount: 15,
    mentorIds: ['jordan'],
  },
  {
    id: 'meanrev',
    name: 'Mean Reversion',
    shortDesc: 'Fade extremes when statistically extended.',
    fullDesc:
      'Z-scoring price relative to a moving mean, building a watchlist by ' +
      'realized vol, and the role of regime detection.',
    difficulty: 'mid',
    category: 'indicator',
    exerciseCount: 18,
    mentorIds: ['sam', 'jordan'],
  },
  {
    id: 'breakout',
    name: 'Breakouts',
    shortDesc: 'Trade out of consolidation in the direction of the impulse.',
    fullDesc:
      'Volatility contraction patterns, range-expansion entries, ' +
      'and managing the inevitable failed-breakout ratio.',
    difficulty: 'mid',
    category: 'pattern',
    exerciseCount: 16,
    mentorIds: ['jon', 'anna'],
  },
];
