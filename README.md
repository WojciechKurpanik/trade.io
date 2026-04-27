# trade.io

A trading-education web app where aspiring traders learn to read charts, recognize patterns, and practice strategies on historical and real-time market data — using artificial money so no one loses real cash before their first real trade.

> ⚠️ This is a training application only. **No real money is traded.** The vast majority of retail traders lose money in real markets — this app exists to flatten that learning curve safely.

## Stack

- **Frontend** — React + TypeScript + Vite + Tailwind CSS, dark "night sky" theme
- **Backend** — Python (FastAPI) with `src/` layout
- **Cloud** — Azure (AI Foundry for the agent, Blob/Cosmos for storage, App Service for hosting, App Configuration for runtime config, Entra ID for users)
- **Market data** — Yahoo Finance (`yfinance`) for OHLCV; live mode polls/streams the latest bars
- **Charting** — `lightweight-charts` (TradingView OSS) plus a custom drawing-tools layer

## Layout

```
trade.io/
├── frontend/              # React app (Vite)
│   └── src/
│       ├── routes/        # Landing, Login, Signup, Assessment, Home, News, Training, Profile, MentorSelect
│       ├── components/    # layout/, landing/, widgets/, chart/, mentor/
│       ├── lib/           # api client, auth helpers
│       └── hooks/
├── src/tradeio/           # Python (FastAPI) service
│   ├── api/routes/        # auth, users, portfolio, market, training, mentors, ai_agent, news, subscriptions
│   ├── core/              # security, exceptions, config
│   ├── models/            # pydantic / domain models
│   ├── services/          # business logic (market_data, ai_agent, training, assessment, subscriptions)
│   ├── azure/             # storage, foundry, app_config, identity adapters
│   └── data/              # seed mentors, strategies, assessment questions
├── tests/                 # pytest suite
├── tradeio_app.py         # FastAPI app factory + uvicorn entry
└── pyproject.toml
```

## Features

### Public landing
- Dark sky / starfield aesthetic with scroll-revealed sections
- Persistent disclaimer ("training only, most retail traders lose money")
- Top-right **Sign In**, center **Join Us** CTA
- Sign-up flow runs a knowledge assessment (newbie / beginner / mid / advanced) and a risk-tolerance profile

### Authenticated dashboard (`/home`)
- Modular, draggable, closeable/reopenable widgets:
  - **Chart** — selectable instrument, horizontal scroll switches between opened tickers, drawing tools (trendlines, MAs, FVG, S/R), buy/sell with stop-loss & take-profit
  - **Stock ticker** — multiple companies with price + Δ%
  - **News tab** — auto-refreshing market headlines
  - **Portfolio** — open positions, entry, current value, P/L absolute and %
  - **Single-instrument info** — depth view with quick buy/sell
  - **Browser** — search and open instruments

### Routes
- `/` landing, `/login`, `/signup` (+ `/assessment`)
- `/home` dashboard
- `/news` aggregated headlines (refreshed every few minutes server-side)
- `/training` strategy library + game-style exercises (ICT, Head & Shoulders, FVG, …) categorized easy/mid/hard
- `/profile` user profile (top-right circular avatar; logout button next to it)

### Training
- Pick a **mentor** (avatar) at start; switch any time:
  - **Jon** — Position trading
  - **Anna** — Swing trading
  - **Mike** — Day trading
  - **Jordan** — Scalping
  - **Sam** — Algorithmic / quantitative
- Each mentor has a learning path with 15–20 graded exercises across strategies (ICT, Trend, Moving averages, FVG, …)
- Mentor pops in mid-exercise with hints; assesses answers (TP/SL placement, FVG drawing, etc.)

### Subscriptions
| Tier | Starting balance | Monthly active bonus | AI agent | Credit-purchase discount |
|------|-----------------:|---------------------:|----------|-------------------------:|
| Basic   | \$100  | \$10  | — (hardcoded lessons) | — |
| Plus    | \$100  | \$20  | 50 queries / month     | 2 % |
| Premium | \$100  | \$100 | 250 queries / month    | 5 % |
| Max     | \$100  | \$500 | Unlimited (1000 high-end, then lower model) | 10 % |

Users can buy more artificial dollars at any time; everything is in artificial USD pegged 1:1.

## Getting started

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
uv sync                         # creates .venv and installs deps
uv run python tradeio_app.py    # starts FastAPI on http://127.0.0.1:8000
```

Copy `.env.example` to `.env` and fill in Azure credentials before running against real Azure resources. With no creds, the backend uses in-memory stubs so the UI is still usable end-to-end during development.

## Status

Scaffold-stage. The directory structure, the landing page, the dashboard layout, and all backend route signatures are in place. Domain logic (real Azure wiring, AI Foundry calls, broker-style order matching, real-time data streaming) is stubbed and intentionally easy to replace module-by-module.
