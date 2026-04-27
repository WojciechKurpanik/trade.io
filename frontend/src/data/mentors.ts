export interface Mentor {
  id: string;
  name: string;
  style: string;
  tagline: string;
  bio: string;
  strategies: string[];
  vibe: 'formal' | 'business-casual' | 'casual';
  gradient: string;
}

export const mentors: Mentor[] = [
  {
    id: 'jon',
    name: 'Jon',
    style: 'Position Trading',
    tagline: 'Patience compounds. Hold the thesis until the chart breaks it.',
    bio:
      'Jon trades on weekly and monthly horizons. He teaches secular trends, ' +
      'macro context, and how to size into a position without over-trading.',
    strategies: ['Trend Trading', 'Moving Averages', 'Macro Levels', 'Breakouts'],
    vibe: 'formal',
    gradient: 'linear-gradient(135deg, #5b3b8c 0%, #1d2566 100%)',
  },
  {
    id: 'anna',
    name: 'Anna',
    style: 'Swing Trading',
    tagline: 'Trade the wave, not the weather.',
    bio:
      'Anna holds positions across days to weeks. Her playbook is built around ' +
      'pullback entries inside a confirmed trend and risk-reward asymmetry.',
    strategies: ['Trend Trading', 'Fair Value Gap', 'Head & Shoulders', 'Fib Retracements'],
    vibe: 'business-casual',
    gradient: 'linear-gradient(135deg, #b14ea8 0%, #5b3b8c 100%)',
  },
  {
    id: 'mike',
    name: 'Mike',
    style: 'Day Trading',
    tagline: 'In by the open, flat by the close.',
    bio:
      'Mike is intraday only. He drills order-flow reading, liquidity sweeps, ' +
      'and managing a single conviction trade per session.',
    strategies: ['ICT', 'Liquidity Sweep', 'VWAP', 'Opening Range'],
    vibe: 'business-casual',
    gradient: 'linear-gradient(135deg, #3fc1c9 0%, #1d2566 100%)',
  },
  {
    id: 'jordan',
    name: 'Jordan',
    style: 'Scalping',
    tagline: 'Small edges. Many bites. Iron rules.',
    bio:
      'Jordan teaches the discipline behind tape reading and 1-5 minute charts: ' +
      'pre-defined entries, hard stops, and never widening risk.',
    strategies: ['Tape Reading', 'Order Book', 'Mean Reversion', 'Microstructure'],
    vibe: 'casual',
    gradient: 'linear-gradient(135deg, #ef4444 0%, #b14ea8 100%)',
  },
  {
    id: 'sam',
    name: 'Sam',
    style: 'Algorithmic',
    tagline: 'If it cannot be back-tested, it cannot be trusted.',
    bio:
      'Sam approaches markets as a systems engineer. Strategy lessons focus on ' +
      'rules, signals, and rigorous historical validation before any live execution.',
    strategies: ['Mean Reversion', 'Momentum', 'Pairs Trading', 'Stat Arb'],
    vibe: 'formal',
    gradient: 'linear-gradient(135deg, #22c55e 0%, #1d2566 100%)',
  },
];
