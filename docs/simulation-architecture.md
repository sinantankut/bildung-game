# The Financier RPG — Game Architecture

## Overview

A unified real-time narrative RPG + market simulation set in Gilded Age Philadelphia (1850–1876), inspired by Crusader Kings 2's character-driven strategy and 1990s economic sims like *Capitalism*. You play as Frank Algernon Cowperwood, following his full arc from a 13-year-old boy at a soap auction through financial empire, criminal trial, prison, and eventual rebound.

Three integrated layers form a single game loop:

1. **Character Sheet** — CK2-style personality attributes and traits that evolve through narrative choices
2. **Narrative Event Library** — 39 pre-generated story events with Dreiser-style prose and meaningful choices
3. **Market Simulation** — real-time stock, bond, and real estate markets with historical macro events

**Game flow**: time advances → narrative fires at key dates → player makes choices (shaping character) → player trades (gated by stats) → market reacts → next event.

## Architecture

```
┌─────────────────────────────────────────────┐
│  LAYER 1: Character Sheet                   │
│  5 Stats (0-100): ACUMEN CUNNING CHARISMA    │
│                   STEEL ERUDITION            │
│  5 Trait pairs (earned/lost through choices) │
│  Hidden gauges: Leverage, Scandal            │
└──────────────────┬──────────────────────────┘
                   │ stats gate market features
┌──────────────────▼──────────────────────────┐
│  LAYER 2: Narrative Event Library            │
│  39 events, 123KB JSON, 5 chapters           │
│  Chapters: Rise→Crisis→Trial→Prison→Rebound  │
│  Each event: Dreiser-style prose + 2-3 choices│
│  Choices → attribute_deltas + state_deltas   │
└──────────────────┬──────────────────────────┘
                   │ events trigger at key dates
┌──────────────────▼──────────────────────────┐
│  LAYER 3: Market Simulation                 │
│  14 stocks, 6 bonds, 5 neighborhoods        │
│  12 historical market events                │
│  Real-time tick loop (1 game-week per tick)  │
│  WebSocket push to client                   │
└─────────────────────────────────────────────┘
```

## Tech Stack

- **Backend**: FastAPI + WebSocket on port 8001 (`simulation/`)
- **Frontend**: React Native / Expo for web on port 8081 (`app/`)
- **AI**: DeepSeek API for narrative generation (asynchronous, fire-and-forget)
- **Data**: JSON for narrative event library, Python dataclasses for runtime state

## Directory Structure

```
simulation/
  main.py                      # FastAPI app, WebSocket endpoint, server lifecycle
  models/
    game_state.py              # SimGameState with CharacterAttributes, traits, gauges
    market.py                  # StockState, BondState, RealEstateState, MacroState
    portfolio.py               # Position, Order, TransactionRecord
    events.py                  # NarrativeEvent, EventChoice, StateDelta models
    messages.py                # WebSocket message schemas
  engine/
    simulation.py              # GameLoop — tick orchestrator, narrative event checking
    market_engine.py           # Price calculation, order matching, attribute-gated modifiers
    event_engine.py            # Historical event scheduler (panics, wars, market shocks)
    ai_narrator.py             # LLM narration integration (debounced, fire-and-forget)
  data/
    companies.py               # 14 stocks with tickers, sectors, fundamentals
    bonds.py                   # 6 bonds (government, railroad, municipal)
    real_estate.py             # 5 Philadelphia neighborhoods
    historical_events.py       # 12 date-driven market events
    character.py               # Starting stats, trait definitions, stat market effects
    narrative_events.json      # 39 pre-generated narrative events (123KB)
  scripts/
    generate_events.py         # Batch LLM script for appending events to the library

app/src/
  screens/
    TitleScreen.tsx            # Single BEGIN button → launches unified game
    SimulationScreen.tsx       # Main game screen with top bar, portfolio strip,
                               #   market overview, event log, and bottom toolbar
  components/
    GameClock.tsx              # Date, speed controls (1x/2x/4x/8x), pause/resume
    MarketOverview.tsx         # Scrollable stocks + bonds ticker (FlatList)
    PortfolioSummary.tsx       # Legacy component (replaced by inline portfolio strip)
    EventLog.tsx               # Compact scrolling event feed (72px max, intensity-colored)
    TradeModal.tsx             # Buy/sell modal with large numeric input
    PriceChartModal.tsx        # SVG price chart with grid lines, optional trend line
    CharacterSheet.tsx         # Slide-up panel: stat bars, trait tags, status gauges
    AttributeBar.tsx           # Individual stat bar with color coding
    NarrativeModal.tsx         # Full-screen narrative event with choice buttons
    PhiladelphiaMap.tsx        # 9 tappable Philadelphia locations with detail views
    CharacterPortrait.tsx      # Portrait image display
    SceneIllustration.tsx      # Atmospheric scene image display
    NarrativePane.tsx          # Narrative prose display (legacy narrative mode)
  state/
    SimContext.tsx             # React Context + useReducer for full simulation state
    GameContext.tsx            # Legacy narrative-only context (preserved, unused in unified game)
    assetRegistry.ts           # Static image require() map for portraits/scenes
  api/
    wsClient.ts                # WebSocket client with auto-reconnect
  hooks/
    useWebSocket.ts            # WebSocket connection management hook
  types/
    simulation.ts              # TypeScript interfaces for all simulation data types
```

## Personality System

### Core Stats (0–100, start at age 13)

| Stat | CK2 Analog | Start | Market Effect (threshold-based) |
|------|-----------|-------|----------------------------------|
| ACUMEN | Stewardship | 35 | 30+: 50-week history. 60+: trend indicator. 80+: market direction insight. |
| CUNNING | Intrigue | 25 | 40+: 2% better trade prices. 70+: insider information alerts. |
| CHARISMA | Diplomacy | 30 | 40+: 20% higher credit. 70+: political protection (reduced legal exposure). |
| STEEL | Martial | 20 | 30+: no forced liquidation. 60+: bonus crash recovery profit. Below 15: panic selling. |
| ERUDITION | Learning | 15 | 40+: bond yield comparison. 70+: historical pattern replay. |

### Traits (CK2-style binary pairs)

| Trait | Opposite | Earned (approx. date) | Stat Mod |
|-------|----------|----------------------|----------|
| GREEDY | TEMPERATE | Soap auction (1850) | ±2 ACUMEN |
| AMORALIST | CONVENTIONAL | Lobster-squid (1850) | ±3 CUNNING, +2 STEEL |
| MAGNET | RESERVED | Aileen affair (~1867) | ±3 CHARISMA |
| GAMBLER | PRUDENT | Leverage phase (1868–70) | ±2 ACUMEN |
| UNBREAKABLE | BROKEN | Prison (1872–73) | ±4 STEEL |

### Hidden Gauges

- **Leverage Gauge** (0–100): Tracks overextension from margin buying. Above 80 during Chicago Fire → catastrophic losses.
- **Scandal Counter** (0–100): Social exposure from the Aileen affair. At thresholds, Butler's detectives trigger crisis. CHARISMA slows scandal accumulation.

## Markets

### Stocks (14 companies)

| Ticker | Name | Sector | Initial Price | Volatility |
|--------|------|--------|--------------|------------|
| PRR | Pennsylvania Railroad | Railroad | $45.00 | 0.04 |
| RDG | Reading Railroad | Railroad | $32.00 | 0.06 |
| NPR | Northern Pacific Railroad | Railroad | $78.00 | 0.08 |
| LSM | Lake Shore & Michigan Southern | Railroad | $55.00 | 0.05 |
| UPC | Union Pacific Railroad | Railroad | $60.00 | 0.08 |
| GNB | Girard National Bank | Banking | $112.00 | 0.03 |
| PTC | Philadelphia Trust Co. | Banking | $85.00 | 0.05 |
| JCC | Jay Cooke & Co. | Banking | $95.00 | 0.06 |
| WTR | Waterman & Co. | Brokerage | $22.00 | 0.05 |
| PCI | Pennsylvania Coal & Iron | Industrial | $28.00 | 0.06 |
| PGW | Philadelphia Gas Works | Utility | $40.00 | 0.03 |
| CIN | Continental Insurance | Insurance | $35.00 | 0.07 |
| AFI | American Fire Insurance | Insurance | $30.00 | 0.07 |
| PEN | Pennsylvania Canal Co. | Industrial | $18.00 | 0.04 |

### Bonds (6 instruments)

| ID | Name | Coupon | Risk Spread | Notes |
|----|------|--------|-------------|-------|
| UST5 | U.S. Treasury 5% | 5.0% | 0% | Flight-to-safety during panics |
| UST6W | U.S. Treasury 6% War | 6.0% | 0% | Issued during Civil War |
| PRR7 | Penn Railroad 7% | 7.0% | 2% | Plot-critical |
| NPR8 | Northern Pacific 8% | 8.0% | 8% | Defaults in Panic of 1873 |
| PHL6 | City of Philadelphia 6% | 6.0% | 3% | Corrupt city loans |
| PHL5 | City of Philadelphia 5% | 5.0% | 2% | Shorter maturity |

### Real Estate (5 neighborhoods)

| Neighborhood | Base/sqft | Annual Appreciation |
|-------------|-----------|-------------------|
| Third Street Financial | $15.00 | 3.0% |
| Girard Avenue Elite | $25.00 | 1.5% |
| Tenth Street Middle | $8.00 | 1.0% |
| South Philadelphia | $4.00 | 0.5% |
| Fairmount Industrial | $5.00 | 0.5% |

### Price Model

**Stocks**: `fundamental_drift + random_walk + event_shocks + market_sentiment + order_flow_impact`

**Bonds**: `(coupon_rate / yield_rate) × face_value`, where yield = `risk_free_rate + default_spread + liquidity_spread`

Macro factors (interest rates, inflation, GDP growth, sentiment, liquidity) drift toward regime-specific targets and are shocked by historical events.

## Historical Events

12 date-driven market events. All are historically inevitable — they follow the real timeline.

| Date | Event | Intensity | Key Effects |
|------|-------|-----------|-------------|
| 1857-08-24 | Panic of 1857 | Major | All stocks -25–40%, liquidity drops |
| 1861-04-12 | Civil War Begins | Major | War economy, inflation surges |
| 1863-07-03 | Battle of Gettysburg | Medium | Brief panic, Philadelphia threatened |
| 1865-04-15 | Lincoln Assassination | Medium | Market shock, quick recovery |
| 1866-01-01 | Post-War Boom | Medium | Expansion, high liquidity |
| 1869-09-24 | Black Friday Gold Panic | Medium | Credit tightens |
| 1871-10-08 | Great Chicago Fire | Cataclysmic | Insurance stocks -90%, credit freezes |
| 1871-12-01 | Cowperwood Crisis | Major | Reputation -30, legal exposure +60 |
| 1872-06-01 | Cowperwood Convicted | Major | Reputation -30, legal exposure +90 |
| 1873-03-01 | Cowperwood Pardoned | Medium | Legal exposure -40 |
| 1873-09-18 | Panic of 1873 | Cataclysmic | Jay Cooke -98%, NPR -95%, systemic crash |
| 1873-12-01 | Cowperwood Rebound | Medium | Opportunity to rebuild |

## Narrative Event Library

39 events across 5 chapters, all with Dreiser-style prose (3–5 paragraphs each) and 2–3 meaningful choices that modify personality stats and game state via the delta system. Total: 123KB of JSON.

### Chapter: Rise (16 events, 1850–1871)
Soap auction → lobster-squid → first job → panic of 1857 → meeting Lillian → marriage → Civil War → own brokerage → postwar boom → meeting Butler → city loans → meeting Aileen → Tenth Street → street-railways → leverage building → peak wealth ($1.2M)

### Chapter: Crisis (6 events, Oct–Dec 1871)
Chicago Fire → $60K check decision → Butler discovers affair → Big Three conspiracy → arrest → bankruptcy

### Chapter: Trial (5 events, Jan–Jun 1872)
Arraignment → defense building → prosecution → verdict (guilty) → Supreme Court appeal

### Chapter: Prison (6 events, Jul 1872–Mar 1873)
Eastern State intake → solitary confinement → Aileen's visit → Lillian's estrangement → father's decline → Butler dies / pardon granted

### Chapter: Rebound (6 events, Mar 1873–Dec 1876)
Release from prison → rebuilding → Panic of 1873 → shorting the crash → profit $500K → departure for Chicago

### Choice System

Each event choice produces:
- **attribute_deltas**: Changes to ACUMEN, CUNNING, CHARISMA, STEEL, ERUDITION
- **state_deltas**: Cash, reputation, legal exposure, leverage gauge, scandal counter
- **trait_change**: Optional trait earned or removed

Deltas are applied relative to current state — they work regardless of player's prior choices.

## UI/UX Design

### Single entry point
The title screen has one **BEGIN** button. No mode selection — the unified game starts immediately.

### Screen layout (mobile-first, all text sizes optimized for legibility)

```
┌─────────────────────────────┐
│ ● 1871-03-15  1x 2x 4x 8x ⏸  │  Top bar: GameClock + Net Worth badge
├─────────────────────────────┤
│ CASH $45K | P&L +$3.2K | CREDIT $5K │  Portfolio strip (horizontal)
├─────────────────────────────┤
│ STOCKS                      │
│ PRR  Penn Railroad   $52.30 │  Market overview (main scrollable area)
│ RDG  Reading RR      $38.15 │  Ticker: 14px, Row padding: 8px
│ ...                         │
│ BONDS                       │
│ PHL6  Phila 6s       $97.50 │
├─────────────────────────────┤
│ [1871-03-15] PRR up 2.3%... │  Event log (72px, 11px text)
├─────────────────────────────┤
│ PRR $52.30 | Own:100       │  Toolbar: ticker info, BUY, SELL,
│ [CHART] [BUY] [SELL] [MAP]  │  CHART, MAP (modal), FRANK (sheet)
│ [SAVE]           [FRANK]   │
└─────────────────────────────┘
```

### Modals
- **NarrativeModal**: Full-screen slide-up sheet (88% height), 17px body text, 15px choice text, 32px circular letter badges. Designed for comfortable reading at arm's length.
- **CharacterSheet**: Slide-up panel (85% max height), 18px name, 20px status values, 11px stat labels.
- **TradeModal**: Centered card, 22px ticker, 20px input field, large BUY/SELL confirmation buttons.
- **PriceChartModal**: Centered with 180px-tall SVG chart, responsive width.
- **PhiladelphiaMap**: Slide-up modal (70% height) with tappable location cards.
- **NarrativeModal** (event variant): Auto-fires when a narrative event triggers — shows Dreiser prose + 2–3 choice buttons, pauses game until resolved.

### Attribute-gated features displayed in UI
- **Trend line** on price charts (ACUMEN 60+)
- **Market insight** quotes in portfolio strip (ACUMEN 80+)
- **STEEL protection** tag (STEEL 30+)
- **Effective credit** shown in portfolio strip (CHARISMA-modulated)
- **History weeks** noted on chart (ACUMEN-modulated, 20–200 weeks)

## WebSocket Protocol

### Server → Client Messages

| Type | Payload | When |
|------|---------|------|
| `game_state` | Full SimGameState + narrative_event | On connection, on reconnect |
| `tick_update` | Prices, portfolio, events, attributes, traits, gauges | Every game tick (~2s at 1x) |
| `narrative_event` | Narrative prose + choice list | When a story event triggers |
| `event_outcome` | Updated attributes, traits, gauges, state | After player resolves an event |
| `alert` | Text notification | Order confirmations, margin warnings |
| `error` | Error message | Failed orders, validation errors |

### Client → Server Messages

| Type | Payload | Purpose |
|------|---------|---------|
| `start_game` | `{session_id}` | Begin new game |
| `resume` / `pause` | `{}` | Time control |
| `set_speed` | `{speed: 1|2|4|8}` | Simulation speed (1 tick = 1 game-week) |
| `place_order` | `{ticker, asset_type, side, quantity}` | Buy/sell |
| `resolve_event` | `{choice: "A"|"B"|"C"}` | Pick narrative event choice |
| `save_game` / `load_game` | `{}` / `{slot}` | Persistence |

## How to Run

```bash
# Terminal 1: Simulation server
cd simulation
../backend/.venv/bin/uvicorn main:app --reload --port 8001

# Terminal 2: Frontend
cd app
npx expo start --web
```

Open `http://localhost:8081`, tap **BEGIN**. The game starts at June 15, 1850 — Frank is 13. The first narrative event (The Soap Auction) fires immediately. Make choices to shape Frank's personality, then trade in the live market between story events. Pause or adjust speed anytime.

## Branch Strategy

- `main` — Original turn-based AI-narrative game (preserved)
- `feature/real-time-simulation` — Unified CK2-style RPG + market simulation (active development)
