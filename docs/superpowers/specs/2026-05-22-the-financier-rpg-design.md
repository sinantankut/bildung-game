# The Financier RPG — Design Spec

## Overview

A mobile-first, LLM-driven role-playing game based on Theodore Dreiser's *The Financier* (1912). The player assumes the role of Frank Cowperwood, navigating Gilded Age Philadelphia through branching what-if scenarios. Characters are simulated by AI, bounded by the world rules of the source material. The game is choice-driven, with a Gilded Age visual aesthetic and pre-generated character/scene imagery.

## Core Architecture

### LLM as Game Engine

The LLM serves as the game engine. No separate simulation layer — the sourcebook content loaded into the system prompt constrains the LLM to Gilded Age Philadelphia's rules, character profiles, and tone.

**System prompt** is built from the Obsidian vault sourcebook:
- Character profiles (traits, backgrounds, relationships, arcs)
- World rules ([[Social Hierarchy]], [[Financial System]], [[Political Machine]], [[Legal System]])
- Narrative tone (Dreiser's naturalistic prose style)
- Key locations and time period context

**Game state** is a JSON object tracked per session:

```json
{
  "scene": "Butler's study, evening",
  "chapter_phase": "rise",
  "date": "March 1867",
  "wealth": 850000,
  "reputation": 72,
  "legal_exposure": 15,
  "relationships": {
    "aileen_butler": {
      "affection": 85,
      "defiance": 70,
      "status": "secret_lover",
      "current_goal": "convince_frank_to_leave_lillian"
    },
    "edward_butler": {
      "trust": 60,
      "status": "patron"
    },
    "lillian_cowperwood": {
      "affection": 40,
      "status": "estranged_wife"
    },
    "george_stener": {
      "trust": 90,
      "status": "partner"
    }
  },
  "active_threads": ["street_railway_consolidation", "aileen_affair"],
  "pending_events": ["chicago_fire_approaching"],
  "holdings": [
    {"name": "Fifth & Sixth St. Line", "value": 200000, "change": 0.12},
    {"name": "City Loan Certificates", "value": 350000, "change": 0.08},
    {"name": "Green St. Depot Property", "value": 150000, "change": -0.03},
    {"name": "Reading Railroad (200 sh.)", "value": 150000, "change": 0.05}
  ]
}
```

### Core Loop

1. LLM reads current scene + state, generates narrative prose (~1-3 paragraphs)
2. LLM produces 2-4 choices
3. Player taps a choice
4. LLM narrates outcome, mutates state JSON, advances scene
5. Repeat

## AI Character System

### Character Instantiation

Each character is instantiated from their Obsidian sourcebook profile (traits, background, goals, fears, relationship history). When a scene involves multiple characters, the LLM simulates all of them with fidelity to their profiles.

**Psychological constraints are absolute.** Butler will never forgive. Aileen will never betray Cowperwood. Stener will always fold under pressure. The AI can improvise freely within these boundaries.

### Character State

Each character has latent state tracked in the relationships object:

- **Affection/trust** — numeric, shifts based on player choices and events
- **Current goal** — what the character wants right now (drives off-screen action)
- **Status** — relationship label (patron, secret_lover, estranged_wife, etc.)

### Autonomous Character Action

Between scenes, the LLM simulates what characters are doing off-screen. A scene can open with "Butler has summoned you to his office" — the player didn't initiate that. The world has its own momentum.

### World Consistency as Hard Boundary

Any character action must pass a simple check: does it fit Gilded Age Philadelphia's rules? The sourcebook's social hierarchy, legal system, and financial system notes are the rulebook. Examples of hard boundaries: a woman in 1870 cannot open a bank account independently; a convicted financier cannot vote; divorce carries catastrophic social consequences.

## Game Flow

### Scene Structure

The game is a sequence of scenes, each a self-contained dramatic beat:
- A conversation in Butler's office
- A tense moment on the exchange floor
- A clandestine meeting with Aileen
- A courtroom cross-examination

Each scene: LLM narrates situation → player chooses → LLM narrates outcome → next scene.

### Scene Generation

Between scenes, the LLM considers:
- Pending events approaching (Chicago Fire, trial date)
- What each major character wants right now
- Consequences from previous choices ripening
- Opportunities or threats emerging from world state

Then writes the next scene and presents it. No predetermined sequence.

### Branching

Branching is organic, not a tree. No pre-scripted flowchart. The LLM generates scenes based on accumulated state. Refuse the Aileen affair? Affection drops, Butler never becomes your enemy, but you lose your most passionate ally. Branches emerge from the simulation.

### Major Story Arcs

Certain large-scale events are inevitable because they're features of the world, not the plot:
- The Great Chicago Fire happens October 1871 — the player cannot prevent it
- The Panic of 1873 happens — it's a systemic economic event
- How leveraged you are when these hit, who your allies are, whether you have reserves — that's the player's domain

### End Conditions

Game continues until:
- Cowperwood reaches a terminal state (permanent ruin with no path back)
- Cowperwood reaches a triumph state (departure for Chicago, as in the novel's end)
- The timeline reaches ~1876 with whatever outcome the player has carved
- Death (rare but possible — duel, illness, prison violence)

## UI Design

### Gilded Age Aesthetic

Dark wood tones, gold leaf accents, gaslight warmth. Period typography (serifs, small caps, letterpress feel). The UI should feel like it exists in 1870s Philadelphia.

### Main Screen

```
┌─────────────────────────────────┐
│  Chapter XIV: The City Loan     │  ← Scene header (collapsed)
│                                 │
│  Butler leaned back in his      │
│  leather chair, studying you    │
│  with those deep gray eyes.     │  ← Narrative prose (scrollable)
│  "Cowperwood, the city needs    │     ~1-3 paragraphs per scene
│  a man who can handle the       │
│  loan certificates. Quietly."   │
│                                 │
│  ┌───────────────────────────┐  │
│  │ A. Accept. He's your      │  │
│  │    gateway to the machine.│  │  ← Choice buttons (2-4)
│  └───────────────────────────┘  │
│  ┌───────────────────────────┐  │
│  │ B. Negotiate a higher     │  │
│  │    commission.            │  │
│  └───────────────────────────┘  │
│  ┌───────────────────────────┐  │
│  │ C. Decline. The Treasury  │  │
│  │    smells risky.          │  │
│  └───────────────────────────┘  │
│                                 │
│  ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ │
│  ↑ Swipe up for ledger         │  ← Secondary drawer
└─────────────────────────────────┘
```

### The Ledger (Portfolio Component)

Swipe-up drawer showing Cowperwood's financial position. The chosen "Ledger" design:

- Net worth and cash at top
- Holdings list with performance indicators (▲/▼ + percentage)
- Pending opportunities section
- Dark background with gold accents, period typography
- Feels like a private banker's ledger book by gaslight

### Session Length

One scene = 1-3 minutes. Designed for mobile play in short sessions.

## Image Generation

### Approach: Pre-generated Asset Library

Images are pre-generated during development using Ollama's local image models, not generated in real-time during gameplay. Real-time generation would add unacceptable latency to scene transitions.

### Model Selection

**Primary — Z-Image Turbo (6B, Apache 2.0):**
- Photorealistic character portraits and scene illustrations
- Prompt source: character physical descriptions from the Obsidian sourcebook
- Style direction: "oil painting style, late 1860s Philadelphia, Gilded Age portraiture"

**Secondary — FLUX.2 Klein (4B, Apache 2.0):**
- Text-heavy images: stock certificates, newspaper clippings, handwritten letters
- Used for period-authentic documents displayed in the ledger drawer

### Asset Types to Generate

1. **Character portraits** — each major character (Cowperwood, Aileen, Butler, Lillian, Stener, Mollenhauer, Simpson). Generated once, shown when character first appears and in the ledger's relationship view.
2. **Scene illustrations** — key location establishing shots (exchange floor, Butler's study, Cowperwood mansion, Eastern Penitentiary, Tenth Street house).
3. **Key moment illustrations** — major story beats (the lobster/squid scene, the trial, Aileen's prison visit).
4. **Document props** — stock certificates, city loan bonds, newspaper headlines, handwritten letters (FLUX.2).

### Integration

- Character portrait appears alongside first introduction in narrative
- Scene illustration sets atmosphere at scene start
- Documents appear in the ledger drawer
- All images are generated once, stored as assets, served statically

## Technical Stack

### Frontend: React Native / Expo
- Cross-platform iOS and Android from a single codebase
- Gilded Age UI implemented via custom styling (dark palette, gold accents, serif typography)
- Ledger component with dense financial data display
- Choice buttons with period-appropriate styling

### Backend: FastAPI (Python)
- Single endpoint: POST /turn with { session_id, state, choice }
- Constructs full prompt: sourcebook + state + choice
- Calls LLM API
- Parses response: narrative text + state mutation + new choices
- Returns updated scene and state to client

### LLM: DeepSeek (primary), with Kimi 2.6 as alternative
- DeepSeek chosen for structured output reliability (state JSON parsing)
- Full sourcebook fits in context window — no RAG needed
- Prototype will test both models; final choice based on consistency, prose quality, latency, and cost
- Cost consideration: a 30-minute session may involve 60+ API calls; per-token cost matters

### Image Generation: Ollama (local, pre-generation only)
- Z-Image Turbo for character portraits and scene illustrations
- FLUX.2 Klein for document props
- CLI-driven during asset pipeline phase; not called at runtime

## Project Structure

```
bildung_game/
├── app/                          # React Native / Expo frontend
│   ├── components/
│   │   ├── NarrativePane.tsx
│   │   ├── ChoiceButton.tsx
│   │   ├── Ledger.tsx
│   │   └── CharacterPortrait.tsx
│   ├── screens/
│   │   ├── GameScreen.tsx
│   │   └── StartScreen.tsx
│   ├── state/
│   │   └── GameState.ts
│   └── theme/
│       └── gildedAge.ts          # Color palette, typography, spacing
├── backend/                      # FastAPI backend
│   ├── main.py                   # API server, /turn endpoint
│   ├── prompt_builder.py         # Constructs LLM prompts from state + sourcebook
│   ├── state_manager.py          # Validates and applies state mutations
│   └── sourcebook/               # Embedded sourcebook content (from Obsidian vault)
├── assets/                       # Pre-generated images
│   ├── portraits/
│   ├── scenes/
│   └── documents/
└── vault/                        # Obsidian vault (source material)
    ├── Characters/
    ├── Setting/
    ├── Plot/
    └── Game_Design/
```

## Open Questions

1. **State storage** — Session persistence: local device storage vs. backend database? Local-first avoids server costs; backend enables multi-device play.
2. **Session management** — Single playthrough or multiple save slots?
3. **Monetization** — Free, paid, or subscription? Cost per LLM call matters.
4. **Prompt caching** — Can we cache the sourcebook portion of the system prompt to reduce per-turn costs? DeepSeek and Anthropic both support this; needs verification for DeepSeek.
5. **Testing** — How do we validate that characters stay in character across 100+ turns? Automated state invariant checks?

## Design Decisions Summary

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Game style | Narrative RPG, choice-driven | Best mobile UX, LLM-friendly |
| Player role | Frank Cowperwood | Natural entry point, sourcebook built around him |
| Story branching | Emergent (what-if), not fixed | Greater replay value, suits LLM strengths |
| Character AI | Fully emergent, world-bounded | Maximum creative freedom, sourcebook as guardrail |
| UI aesthetic | Gilded Age (dark wood, gold) | Immersive, matches source material |
| Portfolio | "The Ledger" design | Anchors game in financial mindset |
| Frontend | React Native / Expo | Cross-platform mobile |
| Backend | FastAPI (Python) | LLM SDK ecosystem, simple API surface |
| LLM | DeepSeek (primary) | Structured output reliability, low cost |
| Image gen | Z-Image Turbo (Ollama) | Local, Apache 2.0, photorealistic |
| Image approach | Pre-generated library | Avoids runtime latency |
