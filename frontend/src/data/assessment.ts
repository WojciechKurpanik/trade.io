/**
 * Knowledge-assessment questions used at signup and any time the user wants to
 * retake. Difficulty is implicit in the option weighting, not the order.
 */

export interface Question {
  id: string;
  prompt: string;
  options: { label: string; weight: number }[];
}

export const knowledgeQuestions: Question[] = [
  {
    id: 'k1',
    prompt: 'What does a "stop-loss" order do?',
    options: [
      { label: 'Closes a position automatically when price moves against you to a chosen level', weight: 3 },
      { label: 'Locks in profit when a target price is reached', weight: 1 },
      { label: 'Cancels all open orders for a symbol', weight: 0 },
      { label: 'Not sure', weight: 0 },
    ],
  },
  {
    id: 'k2',
    prompt: 'A "Fair Value Gap" (FVG) refers to:',
    options: [
      { label: 'A 3-candle imbalance where price moved fast enough to leave an unfilled range', weight: 3 },
      { label: 'The spread between bid and ask', weight: 1 },
      { label: 'The gap between two daily closes', weight: 1 },
      { label: 'Not sure', weight: 0 },
    ],
  },
  {
    id: 'k3',
    prompt: 'Which timeframe is most associated with scalping?',
    options: [
      { label: '1-second to 5-minute', weight: 3 },
      { label: '15-minute to 1-hour', weight: 2 },
      { label: 'Daily to weekly', weight: 1 },
      { label: 'Not sure', weight: 0 },
    ],
  },
  {
    id: 'k4',
    prompt: 'A Head & Shoulders pattern typically signals:',
    options: [
      { label: 'A potential trend reversal', weight: 3 },
      { label: 'A trend continuation', weight: 1 },
      { label: 'A volume spike with no directional bias', weight: 0 },
      { label: 'Not sure', weight: 0 },
    ],
  },
  {
    id: 'k5',
    prompt: 'If a position is risking $50 to potentially make $150, the R:R is:',
    options: [
      { label: '1:3', weight: 3 },
      { label: '3:1', weight: 1 },
      { label: '1:1', weight: 0 },
      { label: 'Not sure', weight: 0 },
    ],
  },
  {
    id: 'k6',
    prompt: 'In ICT methodology, "liquidity" most often refers to:',
    options: [
      { label: 'Resting orders, often clustered above swing highs and below swing lows', weight: 3 },
      { label: 'Total dollar volume traded today', weight: 1 },
      { label: 'How fast you can deposit funds', weight: 0 },
      { label: 'Not sure', weight: 0 },
    ],
  },
  {
    id: 'k7',
    prompt: 'Which is true about moving averages?',
    options: [
      { label: 'They lag price; longer lookbacks lag more', weight: 3 },
      { label: 'They predict the next bar', weight: 0 },
      { label: 'They always cross at trend reversals', weight: 0 },
      { label: 'Not sure', weight: 0 },
    ],
  },
];

export interface RiskQuestion {
  id: string;
  prompt: string;
  options: { label: string; profile: 'conservative' | 'balanced' | 'aggressive' }[];
}

export const riskQuestions: RiskQuestion[] = [
  {
    id: 'r1',
    prompt: 'Your portfolio drops 20% in a week. You:',
    options: [
      { label: 'Cut exposure and step back', profile: 'conservative' },
      { label: 'Hold and review the thesis', profile: 'balanced' },
      { label: 'See it as a buying opportunity', profile: 'aggressive' },
    ],
  },
  {
    id: 'r2',
    prompt: 'Your preferred trade idea on a single symbol risks:',
    options: [
      { label: '0.25% of the account', profile: 'conservative' },
      { label: '1% of the account', profile: 'balanced' },
      { label: '5%+ of the account', profile: 'aggressive' },
    ],
  },
  {
    id: 'r3',
    prompt: 'You prefer trades with reward-to-risk of:',
    options: [
      { label: '1:1, high win-rate', profile: 'conservative' },
      { label: '1:2 or 1:3, balanced', profile: 'balanced' },
      { label: '1:5+, low win-rate', profile: 'aggressive' },
    ],
  },
];

export type KnowledgeLevel = 'newbie' | 'beginner' | 'mid' | 'advanced';

export function classifyKnowledge(score: number, max: number): KnowledgeLevel {
  const ratio = score / max;
  if (ratio < 0.2) return 'newbie';
  if (ratio < 0.5) return 'beginner';
  if (ratio < 0.8) return 'mid';
  return 'advanced';
}
