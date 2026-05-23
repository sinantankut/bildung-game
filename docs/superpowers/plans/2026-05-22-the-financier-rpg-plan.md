# The Financier RPG — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first, LLM-driven RPG where the player is Frank Cowperwood navigating Gilded Age Philadelphia through emergent branching scenarios, with AI-simulated characters and pre-generated period imagery.

**Architecture:** FastAPI backend exposes a single `/turn` endpoint that packages game state + sourcebook into a DeepSeek LLM prompt, returns narrative prose and state mutations. React Native/Expo frontend renders the Gilded Age UI: narrative pane, choice buttons, and a swipe-up Ledger drawer. Images are pre-generated via Ollama Z-Image Turbo and served as static assets.

**Tech Stack:** FastAPI (Python 3.11+), React Native/Expo (TypeScript), DeepSeek API (openai-compatible), Ollama Z-Image Turbo (local), JSON state tracking

---

## File Structure

```
bildung_game/
├── backend/
│   ├── main.py                   # FastAPI app, POST /turn endpoint
│   ├── models.py                 # Pydantic models: GameState, TurnRequest, TurnResponse
│   ├── prompt_builder.py         # Renders Jinja2 template: sourcebook + state + choice → LLM prompt
│   ├── llm_client.py             # DeepSeek API wrapper (openai-compatible)
│   ├── templates/
│   │   └── system_prompt.j2      # Jinja2 template for the full system prompt
│   ├── sourcebook/               # Flat-text copies of sourcebook for prompt inclusion
│   │   ├── characters.txt
│   │   ├── world_rules.txt
│   │   └── tone.txt
│   └── requirements.txt
├── app/                          # Expo project
│   ├── App.tsx
│   ├── src/
│   │   ├── types/
│   │   │   └── game.ts           # TypeScript types mirroring backend models.py
│   │   ├── theme/
│   │   │   └── gildedAge.ts      # Color palette, typography constants
│   │   ├── api/
│   │   │   └── client.ts         # fetch wrapper for POST /turn
│   │   ├── state/
│   │   │   └── GameContext.tsx     # React Context for game state
│   │   ├── components/
│   │   │   ├── NarrativePane.tsx  # Scrollable prose display
│   │   │   ├── ChoiceButton.tsx   # Tappable choice card
│   │   │   ├── ChoiceList.tsx     # Renders 2-4 ChoiceButtons
│   │   │   ├── Ledger.tsx         # Swipe-up portfolio drawer
│   │   │   ├── CharacterPortrait.tsx  # Character image with name
│   │   │   └── EndScreen.tsx      # Game-over / epilogue screen
│   │   ├── screens/
│   │   │   ├── TitleScreen.tsx    # Start new game / continue
│   │   │   └── GameScreen.tsx     # Main game screen (narrative + choices + ledger)
│   └── assets/
│       ├── portraits/             # Pre-generated character portraits
│       ├── scenes/                # Pre-generated location establishing shots
│       └── documents/             # Pre-generated period documents
├── scripts/
│   └── generate_assets.sh        # Batch script to generate all images via Ollama CLI
└── assets/                       # Source-of-truth for generated images
    ├── portraits/
    ├── scenes/
    └── documents/
```

**Why these boundaries:** `models.py` is shared contract between backend and frontend (TypeScript types mirror it). `prompt_builder.py` isolates prompt construction from API wiring so the template can be iterated without touching the server. `llm_client.py` isolates the LLM provider so DeepSeek/Kimi can be swapped with one file change. Components are split by UI role — NarrativePane, ChoiceList, and Ledger are independently testable.

---

### Task 1: Project scaffolding

**Files:**
- Create: `backend/requirements.txt`
- Create: `backend/main.py` (placeholder)
- Create: `backend/models.py` (placeholder)
- Create: `app/` (via Expo init)

- [ ] **Step 1: Initialize Expo project**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game
npx create-expo-app@latest app --template blank-typescript
```

Expected: Expo project created in `app/` directory.

- [ ] **Step 2: Create backend requirements file**

Write `backend/requirements.txt`:
```
fastapi==0.115.6
uvicorn[standard]==0.34.0
pydantic==2.10.4
openai==1.59.3
jinja2==3.1.5
python-dotenv==1.0.1
```

- [ ] **Step 3: Create backend placeholder files**

Write `backend/main.py`:
```python
from fastapi import FastAPI

app = FastAPI(title="The Financier RPG")


@app.get("/health")
async def health():
    return {"status": "ok"}
```

Write `backend/models.py`:
```python
"""Shared data models for game state, requests, and responses."""
```

- [ ] **Step 4: Verify backend starts**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/backend
pip install -r requirements.txt
uvicorn main:app --port 8000 &
sleep 2
curl http://localhost:8000/health
kill %1
```

Expected: `{"status":"ok"}`

- [ ] **Step 5: Verify Expo starts**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/app
npx expo start --web --port 8081 &
sleep 5
kill %1
```

Expected: Metro bundler starts without errors.

---

### Task 2: Backend data models

**Files:**
- Create: `backend/models.py`
- Create: `app/src/types/game.ts`

- [ ] **Step 1: Write the Pydantic models**

Write `backend/models.py`:
```python
"""Shared data models for game state, requests, and responses."""
from pydantic import BaseModel, Field
from typing import Optional


class Relationship(BaseModel):
    affection: int = Field(default=50, ge=0, le=100)
    trust: int = Field(default=50, ge=0, le=100)
    status: str = "neutral"
    current_goal: str = ""


class Holding(BaseModel):
    name: str
    value: int
    change_pct: float = 0.0


class Choice(BaseModel):
    letter: str  # "A", "B", "C", "D"
    text: str
    hint: Optional[str] = None  # subtle preview of likely consequence


class GameState(BaseModel):
    scene: str = ""
    chapter_phase: str = "rise"
    date: str = "October 1853"
    wealth: int = 25000
    cash: int = 5000
    reputation: int = Field(default=50, ge=0, le=100)
    legal_exposure: int = Field(default=0, ge=0, le=100)
    relationships: dict[str, Relationship] = Field(default_factory=dict)
    active_threads: list[str] = Field(default_factory=list)
    pending_events: list[str] = Field(default_factory=list)
    holdings: list[Holding] = Field(default_factory=list)
    scene_count: int = 0


class TurnRequest(BaseModel):
    session_id: str
    state: GameState
    choice: str  # "A", "B", "C", or "D"


class TurnResponse(BaseModel):
    narrative: str
    choices: list[Choice]
    state: GameState
    scene_illustration: Optional[str] = None  # filename, e.g. "exchange_floor.png"
    character_portrait: Optional[str] = None   # filename of character appearing
    is_game_over: bool = False
    ending_type: Optional[str] = None  # "ruin", "triumph", "death", "timeline_end"
```

- [ ] **Step 2: Write TypeScript types mirroring the backend models**

Write `app/src/types/game.ts`:
```typescript
export interface Relationship {
  affection: number;
  trust: number;
  status: string;
  current_goal: string;
}

export interface Holding {
  name: string;
  value: number;
  change_pct: number;
}

export interface Choice {
  letter: string;
  text: string;
  hint?: string;
}

export interface GameState {
  scene: string;
  chapter_phase: string;
  date: string;
  wealth: number;
  cash: number;
  reputation: number;
  legal_exposure: number;
  relationships: Record<string, Relationship>;
  active_threads: string[];
  pending_events: string[];
  holdings: Holding[];
  scene_count: number;
}

export interface TurnRequest {
  session_id: string;
  state: GameState;
  choice: string;
}

export interface TurnResponse {
  narrative: string;
  choices: Choice[];
  state: GameState;
  scene_illustration?: string;
  character_portrait?: string;
  is_game_over: boolean;
  ending_type?: string;
}
```

- [ ] **Step 3: Verify models import correctly**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/backend
python -c "from models import GameState, TurnRequest, TurnResponse; gs = GameState(); print(gs.model_dump_json())"
```

Expected: JSON dump of default GameState.

- [ ] **Step 4: Verify TypeScript types compile**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/app
npx tsc --noEmit src/types/game.ts
```

Expected: No errors.

---

### Task 3: Sourcebook text extraction

**Files:**
- Create: `backend/sourcebook/characters.txt`
- Create: `backend/sourcebook/world_rules.txt`
- Create: `backend/sourcebook/tone.txt`

- [ ] **Step 1: Extract character profiles into flat text**

Write `backend/sourcebook/characters.txt` by concatenating the frontmatter-stripped content of each character file. The content is:

```
=== FRANK ALGERNON COWPERWOOD (Protagonist) ===
Born 1837. Brilliant, amoral financier. Gray eyes, light-brown mustache, medium height, vigorous posture. Ruthless pragmatist — sees law and morality as traps for the unwary. Philosophy: "I satisfy myself." At age 10, watches a lobster devour a squid in a fish-market tank — this becomes his core worldview: life is predation, the strong consume the weak. At 13, first business success: buys soap at auction for $32, resells for $62. Father: Henry Cowperwood Sr., bank cashier. Wife: Lillian (estranged). Mistress: Aileen Butler. Key skills: finance, negotiation, deception, strategic planning. Cannot feel guilt for infidelity or financial manipulation. Stoic under pressure. Weaknesses: over-leverage, sexual indiscretion, contempt for social convention. Arc: rise (1860s-1870, ~$1.2M) → Chicago Fire crisis → trial and conviction for larceny (4 years 3 months) → 13 months in Eastern Penitentiary → pardon → shorts Panic of 1873 for ~$500K → leaves Philadelphia for Chicago.

=== AILEEN BUTLER (Love Interest) ===
Daughter of Edward Butler, Irish Catholic political boss. Golden-red hair ("an aureole"), large sparkling eyes, exquisite complexion. Passionate, defiant, fiercely loyal, impulsive. Convent-educated. She is Cowperwood's all-consuming passion — and he is her entire world. Rejects Catholic upbringing for Cowperwood's amoral worldview. Believes their love justifies everything. Feels no shame about the affair — only anger at being caught. Visits Cowperwood in prison; he breaks down and cries in her arms. Arc: adored daughter → defiant rebel → Cowperwood's most loyal supporter → marries him after his divorce, moves to Chicago. CORE CONSTRAINT: Aileen will NEVER betray Cowperwood. Her affection may fluctuate with neglect, but she will never turn against him. Her defiance rises when pressured by her father.

=== EDWARD MALIA BUTLER (Antagonist) ===
Irish immigrant who rose from laborer to millionaire contractor and one of Philadelphia's "Big Three" political bosses. Large build, deep gray eyes under shaggy brows, strong Irish features. Dominating patriarch. Devout Catholic — divorce is a mortal sin. Shrewd, vengeful, sentimental about his children. Initially Cowperwood's patron — becomes his mortal enemy after discovering Cowperwood's affair with his daughter Aileen. Hires Pinkerton detectives. Engineers the prosecution and conviction. Blocks pardon attempts. Dies of heart failure while brooding over Aileen. His death removes the obstacle to Cowperwood's pardon. Controls construction contracts, Irish Catholic voting bloc, police/courts. CORE CONSTRAINT: Butler will NEVER forgive Cowperwood for the affair with Aileen. Once the affair is discovered, Butler becomes an implacable enemy. He cannot be reasoned with, bribed, or appeased on this matter.

=== GEORGE W. STENER (Weak Partner) ===
City Treasurer of Philadelphia. Pale, flaccid, nervous. Weak, easily led, greedy but fearful. Former small-time insurance agent (~$2,500/year). Elected City Treasurer 1864 through political connections. Financially ignorant — entirely dependent on Cowperwood. Profits enormously from illegal city loan schemes. Panics during the Chicago Fire crisis and refuses Cowperwood further aid. Testifies against Cowperwood at trial. Convicted alongside Cowperwood (4 years 9 months). Returns to nothing. CORE CONSTRAINT: Stener will ALWAYS fold under pressure. He can never be relied upon in a crisis. If threatened, he will betray anyone to save himself.

=== LILLIAN COWPERWOOD (First Wife) ===
Widow five years older than Cowperwood when they married. Conventional, gentle, emotionally reserved. Dark hair, gentle features. Lacks the passion Frank craves. Intuits the affair with Aileen but maintains a facade. Devastated by the anonymous letter revealing the affair. Refuses divorce initially: "I never saw such a man as you. I don't believe you have any heart." Eventually grants divorce after Frank's comeback. Becomes religious. Settles in West Philadelphia with the children. Takes his money but condemns his morals. CORE CONSTRAINT: Lillian will not fight dirty. She suffers, withdraws, and eventually accepts. She does not scheme or seek revenge.

=== HENRY COWPERWOOD SR. (Father) ===
Frank's father. Bank cashier at Third National Bank. Thin legs, gray hair, snow-white side-whiskers. Proud of Frank's success. Loses his position due to Frank's disgrace. Reduced to bookkeeping at a small bank, carrying his lunch in a box. Reads the Bible obsessively. Becomes a "pathetic wreck." His courage and dreams are gone. CORE CONSTRAINT: Henry Sr. is collateral damage. He never blames Frank openly, but his decline is a visible cost of Frank's actions.

=== HENRY MOLLENHAUER (Political Boss) ===
One of the "Big Three." German-born, old elite ties. Detached, aristocratic. Never risks openly on the exchange — operates through agents. Represents impersonal systemic opposition. No personal vendetta against Cowperwood — will support or destroy based on political calculation. Buys Cowperwood's house furnishings at auction (not out of malice — he simply wants them).

=== MARK SIMPSON (Political Boss / Senator) ===
One of the "Big Three." U.S. Senator. Refined, art collector. Buys Cowperwood's best art at the sheriff's sale. Coldly pragmatic. Can appreciate beauty while destroying its creator. No personal animus — decisions are purely political.

=== HARPER STEGER (Defense Lawyer) ===
Cowperwood's loyal lawyer. Clever, down-to-earth, witty. Makes a strong legal defense but cannot overcome political forces. Eventually works pro bono when Cowperwood can't pay. The "loyal retainer" archetype. CORE CONSTRAINT: Steger is professionally loyal and will provide the best legal defense possible. He does not judge Cowperwood's morals.
```

- [ ] **Step 2: Extract world rules into flat text**

Write `backend/sourcebook/world_rules.txt`:
```
=== SOCIAL HIERARCHY ===
Five tiers: (1) Old Money Elite — generational wealth, European lineage (Drexels, Clarks, Cookes). Socially impregnable. (2) Financier Class — self-made, wealthy but not accepted by old elite (Cowperwood). (3) Political Class — Irish Catholic bosses controlling city machine (Butler). (4) Middle Class — small merchants, clerks, teachers. Economically vulnerable. (5) Working Class — laborers, servants, economically voiceless.
• Upward mobility is possible but capped — one can become rich but never "belong" to old elite.
• Downward mobility is catastrophic and rapid — bankruptcy brings immediate exclusion and contempt.
• Prison is socially annihilating, even for wealthy first-time offenders — a permanent stigma.
• Old Money families do not openly trade on the exchange — they operate through agents.

=== GENDER ROLES ===
• Women belong to the domestic sphere. Excluded from business, politics, and court proceedings.
• Wives are expected to be ignorant of husbands' financial affairs.
• Women are moral guardians of the home.
• A woman in 1870 CANNOT: open a bank account independently, own property in her name (in most circumstances), initiate divorce, vote, hold public office, attend university (with rare exceptions).
• A woman's reputation, once lost, cannot be recovered. The double standard for sexual conduct is absolute.

=== MARRIAGE ===
• Marriage is an economic and social institution, not primarily a love match.
• Divorce in 1870s Philadelphia: ugly, morally stained, socially unacceptable. Very rare in upper classes.
• Catholic prohibition on divorce (critical for the Butler family) — absolute, no exceptions.
• A divorced woman is socially ruined. A man who divorces his wife to marry his mistress is morally condemned even by those who privately do the same.

=== REPUTATION AND HONOR ===
• Public reputation is fragile and is a form of operating capital.
• Business honor (trustworthiness) and personal honor (sexual morality) are intertwined.
• Anonymous letters and gossip are common weapons in social warfare.
• Even those sympathetic to financial misfortune will condemn sexual immorality.

=== RELIGIOUS CONTEXT ===
• Philadelphia has strong Quaker roots — restraint, quiet, discreet capitalism.
• Irish Catholic community (the Butlers): strict doctrine, no divorce, patriarchal family structure.
• Cowperwood is agnostic/naturalist — does not believe in divine reward or punishment.
• Religious observance is expected publicly regardless of private belief.

=== FINANCIAL SYSTEM ===
• The Philadelphia Stock Exchange is on Third Street. Trading is physical, chaotic, face-to-face.
• Instruments: railroad stocks, government bonds, municipal "city loans."
• Leverage/margin trading is standard — brokers trade with borrowed money.
• Short selling is possible but requires significant capital and nerve.
• The City Treasury issues "city loans" (municipal bonds). The Treasurer (Stener) can lend city funds to preferred brokers.
• The "custom" of floating city loans (borrowing from Treasury, trading, depositing later) is technically illegal but universally practiced.
• Financial panics (1857, 1871, 1873) are recurring environmental disasters — they happen, they destroy the over-leveraged, they create opportunity for the liquid.
• The Great Chicago Fire: October 1871. Insurance companies fail. Credit freezes nationwide. This is an unavoidable world event.
• The Panic of 1873: Jay Cooke & Co. fails in September 1873. Systemic collapse. Another unavoidable world event.
• Fire and panic destroy the overextended and enrich the liquid — this is the naturalistic law of the novel's world.

=== POLITICAL MACHINE ===
• Philadelphia is controlled by a Republican machine. The "Big Three" bosses: Mollenhauer (old elite), Simpson (commerce/banking), Butler (Irish vote, construction, police/courts).
• The City Treasury is the main prize — source of cash and patronage.
• Political bosses appoint the Treasurer, judges, and district attorney.
• The machine protects its own and destroys outsiders. Cowperwood is useful until he isn't.
• Law is a weapon, not an impartial framework. Custom overrides legal text — until the machine decides to enforce the text against an enemy.
• After Butler's death, Tom Collins replaces him as the third power. Mollenhauer and Simpson continue.

=== LEGAL SYSTEM ===
• Trial court: Court of Quarter Sessions. Judge Payderson — party hack, politically appointed.
• State Supreme Court: 5 judges. Appeals are politically influenced.
• Conviction for financial crime = 4+ years in Eastern Penitentiary.
• Prison: Eastern Penitentiary, "Pennsylvania System" — complete solitary confinement. Gray stone, 35-foot walls, seven radial wings. Prisoners work in silence: breaking stones, caning chairs, picking oakum.
• Sheriff sells privileges — private rooms, better food, visitor access — for money.
• Pardons are possible through political pressure, but require the right connections and the removal of enemies.
• A convicted felon cannot vote, hold office, or work in finance openly. Reputation is permanently marked.

=== KEY LOCATIONS ===
• Third Street: financial district, Stock Exchange, City Treasury.
• Girard Avenue: wealthy residential area. Cowperwood mansion at 1937 Girard Avenue.
• Chestnut Street: courts and legal district.
• Fairmount Avenue & 21st Street: Eastern Penitentiary.
• Tenth Street: Cowperwood's rented house for secret meetings with Aileen.
• South Sixth Street: brothel district.
• Green's Hotel: brokers gather after exchange hours for informal trading and politics.
• Jay Cooke & Co. at 114 Third Street — gray stone and red brick, symbol of American financial power.
```

- [ ] **Step 3: Extract tone and style guide into flat text**

Write `backend/sourcebook/tone.txt`:
```
=== NARRATIVE TONE ===
Write in the style of Theodore Dreiser's "The Financier" — American literary naturalism, 1912.

PROSE STYLE:
• Dense, serious, unhurried. Long sentences with cumulative clauses.
• Precise about money, prices, percentages. Finance is treated with the gravity of scripture.
• Frank about human nature. Characters are organisms driven by biology, economics, and desire.
• No moralizing. The universe has no moral order. The strong consume the weak — this is presented as fact, not judgment.
• Rich sensory detail: clothing, furniture, architecture, food, weather.
• Period-appropriate vocabulary and idioms (1870s American English).

CHARACTER VOICE:
• Cowperwood: calm, analytical, never apologetic. Speaks in measured sentences. Never defensive.
• Aileen: passionate, impulsive, emotionally direct. Speaks from the heart.
• Butler: gruff, patriarchal, uses moral language to cloak power. Can be sentimental about family.
• Stener: nervous, hedging, over-explains. Weakness is audible in every sentence.
• Lillian: gentle, restrained, suffering in silence. Says less than she feels.
• Mollenhauer/Simpson: cool, courteous, never reveal their real thoughts.

DIALOGUE RULES:
• 1870s American English — no modern slang, no anachronistic concepts.
• Characters do not psychoanalyze themselves. They state wants, not inner conflicts.
• Business conversations are specific: name the stock, the price, the terms.
• Emotional confrontations are dramatic but never sentimental.

SCENE PACING:
• Each scene is a single dramatic beat: an arrival, a conversation, a decision, a revelation.
• Open with physical description of the setting (1-2 sentences).
• End with a clear situation that demands a choice.
• Never summarize time passing — each scene is a discrete moment.

WHAT TO AVOID:
• Modern therapeutic language ("I need space," "processing my feelings," "toxic relationship")
• Anachronistic concepts (credit scores, stock tickers, telephones — not yet widespread in 1870)
• Moral judgments about characters. Present their actions, let the player judge.
• Telling the player how to feel. Show the consequence, don't label it good or bad.
```

- [ ] **Step 4: Verify files exist and are non-empty**

Run:
```bash
wc -l /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/backend/sourcebook/*.txt
```

Expected: Each file has content (>50 lines each).

---

### Task 4: Prompt builder

**Files:**
- Create: `backend/templates/system_prompt.j2`
- Create: `backend/prompt_builder.py`

- [ ] **Step 1: Write the Jinja2 system prompt template**

Write `backend/templates/system_prompt.j2`:
```jinja2
You are the game engine for "The Financier RPG," a choice-driven narrative game based on Theodore Dreiser's novel. You simulate the world of Gilded Age Philadelphia with absolute fidelity.

{{ characters }}

{{ world_rules }}

{{ tone }}

## CURRENT GAME STATE

```json
{{ state_json }}
```

## PLAYER CHOICE

The player has selected: **{{ choice }}**

## YOUR RESPONSE

You must respond with a JSON object containing the updated game state and narrative. Follow these rules:

1. **Narrative**: Write 1-3 paragraphs of narrative prose in Dreiser's style. Describe what happens as a result of the player's choice. Include sensory detail, character reactions, and concrete consequences. End by setting up a new situation that demands a decision.

2. **Choices**: Generate 2-4 choices for the player. Each choice must be meaningfully different in approach or consequence. Choices should reflect the character's actual options given the situation, the time period, and the state. Use the character profiles to ensure each character acts according to their core constraints.

3. **State update**: Return the FULL updated game state as JSON. Mutate the state to reflect the narrative outcome:
   - Update wealth, cash, reputation, legal_exposure based on consequences
   - Update relationship values (affection, trust, status, current_goal) for affected characters
   - Add or remove active_threads and pending_events as the story evolves
   - Update holdings (add new, remove sold, adjust change_pct based on market conditions)
   - Increment scene_count
   - Update scene description and date

4. **Scene illustration**: If the scene takes place in a key location, include the filename of the appropriate illustration (e.g., "exchange_floor.png", "butler_study.png").

5. **Character portrait**: If a character makes their first appearance in this scene, include the filename of their portrait (e.g., "frank_cowperwood.png", "aileen_butler.png").

6. **Game over check**: Set is_game_over to true if:
   - wealth drops below -100000 (permanent ruin)
   - legal_exposure reaches 100 AND the player is in prison with no path out
   - date passes "December 1876" (timeline end)
   - The narrative describes Cowperwood's death

7. **World event triggers**: When the date approaches October 1871, introduce the Great Chicago Fire as a pending event that becomes active. When the date approaches September 1873, introduce the Panic of 1873. These events are INEVITABLE — the player cannot prevent them.

Respond ONLY with the JSON object, no other text:

```json
{
  "narrative": "...",
  "choices": [
    {"letter": "A", "text": "...", "hint": "..."},
    {"letter": "B", "text": "...", "hint": "..."}
  ],
  "state": { ... full updated GameState ... },
  "scene_illustration": "filename.png",
  "character_portrait": "filename.png",
  "is_game_over": false,
  "ending_type": null
}
```
```

- [ ] **Step 2: Write the prompt builder module**

Write `backend/prompt_builder.py`:
```python
"""Builds the full LLM prompt from sourcebook content, game state, and player choice."""
from pathlib import Path
from jinja2 import Environment, FileSystemLoader
from models import GameState

SOURCEBOOK_DIR = Path(__file__).parent / "sourcebook"
TEMPLATES_DIR = Path(__file__).parent / "templates"

_jinja = Environment(loader=FileSystemLoader(str(TEMPLATES_DIR)))


def _read_sourcebook_file(name: str) -> str:
    path = SOURCEBOOK_DIR / name
    if not path.exists():
        raise FileNotFoundError(f"Sourcebook file missing: {path}")
    return path.read_text()


def load_sourcebook() -> dict[str, str]:
    return {
        "characters": _read_sourcebook_file("characters.txt"),
        "world_rules": _read_sourcebook_file("world_rules.txt"),
        "tone": _read_sourcebook_file("tone.txt"),
    }


def build_system_prompt(state: GameState, choice: str) -> str:
    sourcebook = load_sourcebook()
    template = _jinja.get_template("system_prompt.j2")
    return template.render(
        characters=sourcebook["characters"],
        world_rules=sourcebook["world_rules"],
        tone=sourcebook["tone"],
        state_json=state.model_dump_json(indent=2),
        choice=choice,
    )


def build_user_message(choice: str) -> str:
    return f"I choose option {choice}."
```

- [ ] **Step 3: Verify prompt builder works**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/backend
python -c "
from prompt_builder import build_system_prompt
from models import GameState

state = GameState(scene='Butler study', relationships={
    'edward_butler': {'affection': 50, 'trust': 60, 'status': 'patron', 'current_goal': ''}
})
prompt = build_system_prompt(state, 'A')
print(f'Prompt length: {len(prompt)} chars')
print('Contains characters:', 'FRANK ALGERNON COWPERWOOD' in prompt)
print('Contains world rules:', 'SOCIAL HIERARCHY' in prompt)
print('Contains tone:', 'NARRATIVE TONE' in prompt)
print('Contains state JSON:', 'Butler study' in prompt)
print('Contains choice:', 'option A' in prompt)
"
```

Expected: All checks print `True`. Prompt length > 5000 chars.

---

### Task 5: LLM client

**Files:**
- Create: `backend/llm_client.py`

- [ ] **Step 1: Write the LLM client**

Write `backend/llm_client.py`:
```python
"""DeepSeek API client wrapper. Uses OpenAI-compatible interface."""
import json
import os
from openai import OpenAI
from models import TurnResponse


def get_client() -> OpenAI:
    api_key = os.environ.get("DEEPSEEK_API_KEY")
    if not api_key:
        raise RuntimeError("DEEPSEEK_API_KEY environment variable not set")
    return OpenAI(
        api_key=api_key,
        base_url="https://api.deepseek.com",
    )


SYSTEM_PROMPT_ROLE = "system"
USER_ROLE = "user"


def call_llm(system_prompt: str, user_message: str, model: str = "deepseek-chat") -> TurnResponse:
    client = get_client()
    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": SYSTEM_PROMPT_ROLE, "content": system_prompt},
            {"role": USER_ROLE, "content": user_message},
        ],
        temperature=0.8,
        max_tokens=4096,
        response_format={"type": "json_object"},
    )
    raw = response.choices[0].message.content
    if raw is None:
        raise RuntimeError("LLM returned empty response")
    data = json.loads(raw)
    return TurnResponse(**data)
```

- [ ] **Step 2: Verify the client imports and type-checks**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/backend
python -c "
from llm_client import call_llm, get_client
print('LLM client module loads successfully')
print('Note: call_llm requires DEEPSEEK_API_KEY to actually call the API')
"
```

Expected: "LLM client module loads successfully"

---

### Task 6: FastAPI /turn endpoint

**Files:**
- Modify: `backend/main.py`

- [ ] **Step 1: Write the full API server**

Write `backend/main.py`:
```python
"""The Financier RPG — FastAPI backend."""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import TurnRequest, TurnResponse
from prompt_builder import build_system_prompt, build_user_message
from llm_client import call_llm

app = FastAPI(title="The Financier RPG")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/turn", response_model=TurnResponse)
async def take_turn(request: TurnRequest):
    try:
        system_prompt = build_system_prompt(request.state, request.choice)
        user_message = build_user_message(request.choice)
        response = call_llm(system_prompt, user_message)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

- [ ] **Step 2: Verify the server starts and /health responds**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/backend
uvicorn main:app --port 8001 &
sleep 2
curl http://localhost:8001/health
kill %1
```

Expected: `{"status":"ok"}`

---

### Task 7: Gilded Age theme

**Files:**
- Create: `app/src/theme/gildedAge.ts`

- [ ] **Step 1: Write the theme constants**

Write `app/src/theme/gildedAge.ts`:
```typescript
export const colors = {
  background: '#1a1208',        // dark wood
  surface: '#231a0e',           // slightly lighter card surface
  surfaceLight: '#2a1f0a',      // hover/active surface
  gold: '#d4af37',              // primary accent — gold leaf
  goldLight: '#c9a84c',         // lighter gold
  goldDark: '#8b6914',          // muted gold for borders
  text: '#e8dcc8',              // warm off-white (parchment)
  textMuted: '#8b7355',         // muted brown for secondary text
  positive: '#4a8c4a',          // green for gains
  negative: '#c94a4a',          // red for losses
  border: '#5a4a2a',            // subtle border
  danger: '#8b3a3a',            // legal exposure / danger
};

export const typography = {
  heading: {
    fontFamily: 'Georgia, serif',
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.gold,
    letterSpacing: 1,
    textTransform: 'uppercase' as const,
  },
  body: {
    fontFamily: 'Georgia, serif',
    fontSize: 16,
    lineHeight: 26,
    color: colors.text,
  },
  label: {
    fontFamily: 'Georgia, serif',
    fontSize: 10,
    color: colors.textMuted,
    letterSpacing: 3,
    textTransform: 'uppercase' as const,
  },
  figure: {
    fontFamily: 'Georgia, serif',
    fontSize: 22,
    fontWeight: '700' as const,
    color: colors.gold,
  },
  choice: {
    fontFamily: 'Georgia, serif',
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  ledgerItem: {
    fontFamily: 'Georgia, serif',
    fontSize: 13,
    color: colors.text,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const borderWidths = {
  thin: 0.5,
  normal: 1,
  thick: 2,
};

export const borderRadius = {
  sm: 2,
  md: 4,
};
```

- [ ] **Step 2: Verify the theme file compiles**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/app
npx tsc --noEmit src/theme/gildedAge.ts
```

Expected: No errors.

---

### Task 8: API client

**Files:**
- Create: `app/src/api/client.ts`

- [ ] **Step 1: Write the API client**

Write `app/src/api/client.ts`:
```typescript
import { TurnRequest, TurnResponse } from '../types/game';

const BASE_URL = 'http://localhost:8000';

export async function sendTurn(request: TurnRequest): Promise<TurnResponse> {
  const response = await fetch(`${BASE_URL}/turn`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API error ${response.status}: ${error}`);
  }
  return response.json();
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}
```

- [ ] **Step 2: Verify the API client compiles**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/app
npx tsc --noEmit src/api/client.ts
```

Expected: No errors.

---

### Task 9: Game state context

**Files:**
- Create: `app/src/state/GameContext.tsx`

- [ ] **Step 1: Write the React Context for game state**

Write `app/src/state/GameContext.tsx`:
```typescript
import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { GameState, TurnRequest, TurnResponse } from '../types/game';
import { sendTurn } from '../api/client';

const initialState: GameState = {
  scene: 'The Waterman & Co. Office',
  chapter_phase: 'rise',
  date: 'October 1853',
  wealth: 25000,
  cash: 5000,
  reputation: 50,
  legal_exposure: 0,
  relationships: {},
  active_threads: ['clerking_at_waterman'],
  pending_events: [],
  holdings: [],
  scene_count: 0,
};

type GameAction =
  | { type: 'SET_STATE'; state: GameState }
  | { type: 'SET_NARRATIVE'; narrative: string; choices: TurnResponse['choices'] }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_ERROR'; error: string };

interface GameUIState {
  state: GameState;
  narrative: string;
  choices: TurnResponse['choices'];
  loading: boolean;
  error: string | null;
}

const initialUIState: GameUIState = {
  state: initialState,
  narrative: '',
  choices: [],
  loading: false,
  error: null,
};

function reducer(uiState: GameUIState, action: GameAction): GameUIState {
  switch (action.type) {
    case 'SET_STATE':
      return { ...uiState, state: action.state };
    case 'SET_NARRATIVE':
      return { ...uiState, narrative: action.narrative, choices: action.choices, loading: false };
    case 'SET_LOADING':
      return { ...uiState, loading: action.loading, error: null };
    case 'SET_ERROR':
      return { ...uiState, error: action.error, loading: false };
    default:
      return uiState;
  }
}

interface GameContextValue {
  uiState: GameUIState;
  startGame: () => Promise<void>;
  chooseOption: (choice: string) => Promise<void>;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [uiState, dispatch] = useReducer(reducer, initialUIState);

  const startGame = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', loading: true });
    try {
      const request: TurnRequest = {
        session_id: `session_${Date.now()}`,
        state: initialState,
        choice: 'START',
      };
      const response = await sendTurn(request);
      dispatch({ type: 'SET_STATE', state: response.state });
      dispatch({ type: 'SET_NARRATIVE', narrative: response.narrative, choices: response.choices });
    } catch (err: any) {
      dispatch({ type: 'SET_ERROR', error: err.message || 'Failed to start game' });
    }
  }, []);

  const chooseOption = useCallback(async (choice: string) => {
    dispatch({ type: 'SET_LOADING', loading: true });
    try {
      const request: TurnRequest = {
        session_id: `session_${Date.now()}`,
        state: uiState.state,
        choice,
      };
      const response = await sendTurn(request);
      dispatch({ type: 'SET_STATE', state: response.state });
      dispatch({ type: 'SET_NARRATIVE', narrative: response.narrative, choices: response.choices });
    } catch (err: any) {
      dispatch({ type: 'SET_ERROR', error: err.message || 'Failed to process turn' });
    }
  }, [uiState.state]);

  return (
    <GameContext.Provider value={{ uiState, startGame, chooseOption }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
```

- [ ] **Step 2: Verify the context compiles**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/app
npx tsc --noEmit src/state/GameContext.tsx
```

Expected: No errors.

---

### Task 10: UI components

**Files:**
- Create: `app/src/components/NarrativePane.tsx`
- Create: `app/src/components/ChoiceButton.tsx`
- Create: `app/src/components/ChoiceList.tsx`
- Create: `app/src/components/Ledger.tsx`
- Create: `app/src/components/CharacterPortrait.tsx`
- Create: `app/src/components/EndScreen.tsx`

- [ ] **Step 1: Write NarrativePane component**

Write `app/src/components/NarrativePane.tsx`:
```typescript
import React from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../theme/gildedAge';

interface Props {
  narrative: string;
  scene: string;
}

export default function NarrativePane({ narrative, scene }: Props) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sceneHeader}>{scene}</Text>
      <Text style={styles.body}>{narrative}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 2,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  sceneHeader: {
    ...typography.label,
    marginBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.sm,
  },
  body: {
    ...typography.body,
  },
});
```

- [ ] **Step 2: Write ChoiceButton component**

Write `app/src/components/ChoiceButton.tsx`:
```typescript
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderWidths, borderRadius } from '../theme/gildedAge';
import { Choice } from '../types/game';

interface Props {
  choice: Choice;
  onPress: () => void;
  disabled: boolean;
}

export default function ChoiceButton({ choice, onPress, disabled }: Props) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.buttonDisabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={styles.letter}>{choice.letter}.</Text>
      <Text style={styles.text}>{choice.text}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: borderWidths.normal,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  letter: {
    ...typography.figure,
    color: colors.goldDark,
    marginRight: spacing.sm,
    minWidth: 24,
  },
  text: {
    ...typography.choice,
    flex: 1,
  },
});
```

- [ ] **Step 3: Write ChoiceList component**

Write `app/src/components/ChoiceList.tsx`:
```typescript
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Choice } from '../types/game';
import { colors, spacing } from '../theme/gildedAge';
import ChoiceButton from './ChoiceButton';

interface Props {
  choices: Choice[];
  onChoose: (letter: string) => void;
  disabled: boolean;
}

export default function ChoiceList({ choices, onChoose, disabled }: Props) {
  return (
    <View style={styles.container}>
      {choices.map((choice) => (
        <ChoiceButton
          key={choice.letter}
          choice={choice}
          onPress={() => onChoose(choice.letter)}
          disabled={disabled}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    backgroundColor: colors.background,
  },
});
```

- [ ] **Step 4: Write Ledger component**

Write `app/src/components/Ledger.tsx`:
```typescript
import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { GameState } from '../types/game';
import { colors, typography, spacing, borderWidths } from '../theme/gildedAge';

interface Props {
  state: GameState;
}

function formatCurrency(amount: number): string {
  const prefix = amount < 0 ? '-$' : '$';
  return `${prefix}${Math.abs(amount).toLocaleString()}`;
}

function formatPct(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value}%`;
}

export default function Ledger({ state }: Props) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Cowperwood & Co.</Text>
        <Text style={styles.subtitle}>Private Ledger — {state.date}</Text>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.label}>NET WORTH</Text>
          <Text style={styles.figure}>{formatCurrency(state.wealth)}</Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.label}>CASH</Text>
          <Text style={styles.figure}>{formatCurrency(state.cash)}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>HOLDINGS</Text>
        {state.holdings.length === 0 && (
          <Text style={styles.emptyText}>No active holdings</Text>
        )}
        {state.holdings.map((h, i) => (
          <View key={i} style={styles.row}>
            <Text style={styles.itemName}>{h.name}</Text>
            <View style={styles.itemRight}>
              <Text style={styles.itemValue}>{formatCurrency(h.value)}</Text>
              <Text style={h.change_pct >= 0 ? styles.positive : styles.negative}>
                {formatPct(h.change_pct)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>PENDING OPPORTUNITIES</Text>
        {state.pending_events.length === 0 && (
          <Text style={styles.emptyText}>No pending opportunities</Text>
        )}
        {state.pending_events.map((event, i) => (
          <Text key={i} style={styles.opportunity}>→ {event.replace(/_/g, ' ')}</Text>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>STATUS</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{state.reputation}</Text>
            <Text style={styles.statLabel}>REPUTATION</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.danger }]}>{state.legal_exposure}</Text>
            <Text style={styles.statLabel}>LEGAL</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{Object.keys(state.relationships).length}</Text>
            <Text style={styles.statLabel}>ALLIES</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>RELATIONSHIPS</Text>
        {Object.entries(state.relationships).map(([key, rel]) => (
          <View key={key} style={styles.row}>
            <Text style={styles.itemName}>{key.replace(/_/g, ' ')}</Text>
            <View style={styles.itemRight}>
              <Text style={styles.relStatus}>{rel.status}</Text>
              <Text style={styles.relScore}>T:{rel.trust} A:{rel.affection}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>ACTIVE THREADS</Text>
        {state.active_threads.length === 0 && (
          <Text style={styles.emptyText}>No active threads</Text>
        )}
        {state.active_threads.map((thread, i) => (
          <Text key={i} style={styles.thread}>• {thread.replace(/_/g, ' ')}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopWidth: borderWidths.thick,
    borderTopColor: colors.goldDark,
  },
  content: {
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    borderBottomWidth: borderWidths.normal,
    borderBottomColor: colors.goldDark,
    paddingBottom: spacing.md,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.heading,
    fontSize: 14,
  },
  subtitle: {
    ...typography.label,
    fontSize: 9,
    marginTop: 4,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    borderLeftWidth: 2,
    borderLeftColor: colors.gold,
  },
  label: {
    ...typography.label,
    marginBottom: spacing.xs,
  },
  figure: {
    ...typography.figure,
  },
  section: {
    borderTopWidth: borderWidths.thin,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  itemName: {
    ...typography.ledgerItem,
    flex: 1,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemValue: {
    ...typography.ledgerItem,
    color: colors.gold,
  },
  positive: {
    fontSize: 11,
    color: colors.positive,
  },
  negative: {
    fontSize: 11,
    color: colors.negative,
  },
  emptyText: {
    ...typography.ledgerItem,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  opportunity: {
    ...typography.ledgerItem,
    color: colors.goldLight,
    paddingVertical: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.sm,
    flex: 1,
    marginHorizontal: 4,
  },
  statValue: {
    ...typography.figure,
    fontSize: 18,
  },
  statLabel: {
    ...typography.label,
    fontSize: 7,
  },
  relStatus: {
    fontSize: 10,
    color: colors.goldLight,
    fontStyle: 'italic',
  },
  relScore: {
    fontSize: 10,
    color: colors.textMuted,
    marginLeft: spacing.sm,
  },
  thread: {
    ...typography.ledgerItem,
    color: colors.goldLight,
    paddingVertical: 2,
  },
});
```

- [ ] **Step 5: Write CharacterPortrait component**

Write `app/src/components/CharacterPortrait.tsx`:
```typescript
import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme/gildedAge';

interface Props {
  portraitFile?: string;
  name?: string;
}

export default function CharacterPortrait({ portraitFile, name }: Props) {
  if (!portraitFile) return null;

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: `asset://portraits/${portraitFile}` }}
        style={styles.image}
        resizeMode="cover"
      />
      {name && <Text style={styles.name}>{name}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  image: {
    width: 120,
    height: 160,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.goldDark,
  },
  name: {
    ...typography.label,
    marginTop: spacing.xs,
  },
});
```

- [ ] **Step 6: Write EndScreen component**

Write `app/src/components/EndScreen.tsx`:
```typescript
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderWidths, borderRadius } from '../theme/gildedAge';

interface Props {
  endingType: string;
  narrative: string;
  onRestart: () => void;
}

const endingLabels: Record<string, string> = {
  ruin: 'Financial Ruin',
  triumph: 'Triumph',
  death: 'Death',
  timeline_end: 'End of an Era',
};

export default function EndScreen({ endingType, narrative, onRestart }: Props) {
  const label = endingLabels[endingType] || 'The End';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{label}</Text>
      <Text style={styles.body}>{narrative}</Text>
      <TouchableOpacity style={styles.button} onPress={onRestart}>
        <Text style={styles.buttonText}>Begin a New Story</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  title: {
    ...typography.heading,
    fontSize: 28,
    marginBottom: spacing.lg,
    color: colors.gold,
  },
  body: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  button: {
    backgroundColor: colors.surface,
    borderWidth: borderWidths.thick,
    borderColor: colors.gold,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  buttonText: {
    ...typography.heading,
    fontSize: 14,
    color: colors.gold,
  },
});
```

- [ ] **Step 7: Verify all components compile**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/app
npx tsc --noEmit src/components/NarrativePane.tsx src/components/ChoiceButton.tsx src/components/ChoiceList.tsx src/components/Ledger.tsx src/components/CharacterPortrait.tsx src/components/EndScreen.tsx
```

Expected: No errors.

---

### Task 11: Screens

**Files:**
- Create: `app/src/screens/TitleScreen.tsx`
- Create: `app/src/screens/GameScreen.tsx`

- [ ] **Step 1: Write TitleScreen**

Write `app/src/screens/TitleScreen.tsx`:
```typescript
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderWidths, borderRadius } from '../theme/gildedAge';

interface Props {
  onStart: () => void;
  loading: boolean;
}

export default function TitleScreen({ onStart, loading }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>THE FINANCIER</Text>
      <View style={styles.ornament} />
      <Text style={styles.subtitle}>A Novel of Gilded Age Philadelphia</Text>
      <Text style={styles.author}>Based on the novel by Theodore Dreiser</Text>
      <View style={styles.spacer} />
      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={onStart}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Loading...' : 'BEGIN'}
        </Text>
      </TouchableOpacity>
      <Text style={styles.footer}>You are Frank Algernon Cowperwood.</Text>
      <Text style={styles.footerSub}>Your choices shape the story.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  title: {
    ...typography.heading,
    fontSize: 36,
    color: colors.gold,
    letterSpacing: 6,
  },
  ornament: {
    width: 60,
    height: 2,
    backgroundColor: colors.gold,
    marginVertical: spacing.lg,
  },
  subtitle: {
    ...typography.body,
    fontSize: 14,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  author: {
    ...typography.label,
    marginTop: spacing.xs,
  },
  spacer: {
    height: 60,
  },
  button: {
    borderWidth: borderWidths.thick,
    borderColor: colors.gold,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl * 2,
    backgroundColor: colors.surface,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    ...typography.heading,
    fontSize: 16,
    letterSpacing: 4,
  },
  footer: {
    ...typography.body,
    fontSize: 13,
    color: colors.textMuted,
    marginTop: spacing.xl * 2,
  },
  footerSub: {
    ...typography.body,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
});
```

- [ ] **Step 2: Write GameScreen**

Write `app/src/screens/GameScreen.tsx`:
```typescript
import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Modal } from 'react-native';
import { useGame } from '../state/GameContext';
import NarrativePane from '../components/NarrativePane';
import ChoiceList from '../components/ChoiceList';
import Ledger from '../components/Ledger';
import EndScreen from '../components/EndScreen';
import { colors } from '../theme/gildedAge';

export default function GameScreen() {
  const { uiState, chooseOption, startGame } = useGame();
  const [showLedger, setShowLedger] = useState(false);

  if (uiState.error) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: colors.negative, fontFamily: 'Georgia', fontSize: 16 }}>
          {uiState.error}
        </Text>
        <Text style={{ color: colors.text, fontFamily: 'Georgia', marginTop: 16 }}
          onPress={startGame}>
          Tap to retry
        </Text>
      </View>
    );
  }

  if (uiState.narrative === '' && !uiState.loading) {
    return <View style={styles.container} />;
  }

  return (
    <View style={styles.container}>
      <NarrativePane
        narrative={uiState.narrative}
        scene={uiState.state.scene}
      />

      {uiState.loading && (
        <ActivityIndicator
          size="small"
          color={colors.gold}
          style={styles.loader}
        />
      )}

      {!uiState.loading && uiState.choices.length > 0 && (
        <ChoiceList
          choices={uiState.choices}
          onChoose={chooseOption}
          disabled={uiState.loading}
        />
      )}

      <Text style={styles.swipeHint} onPress={() => setShowLedger(true)}>
        ↑ Ledger
      </Text>

      <Modal visible={showLedger} animationType="slide" transparent={false}>
        <View style={styles.modalContainer}>
          <Ledger state={uiState.state} />
          <Text style={styles.closeLedger} onPress={() => setShowLedger(false)}>
            ↓ Close Ledger
          </Text>
        </View>
      </Modal>

      <Modal visible={uiState.choices.length === 0 && uiState.narrative !== '' && !uiState.loading}>
        <EndScreen
          endingType={uiState.state.chapter_phase}
          narrative={uiState.narrative}
          onRestart={startGame}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loader: {
    paddingVertical: 16,
  },
  swipeHint: {
    textAlign: 'center',
    color: colors.textMuted,
    fontFamily: 'Georgia',
    fontSize: 11,
    letterSpacing: 2,
    paddingVertical: 8,
    backgroundColor: colors.background,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  closeLedger: {
    textAlign: 'center',
    color: colors.goldDark,
    fontFamily: 'Georgia',
    fontSize: 11,
    letterSpacing: 2,
    paddingVertical: 12,
  },
});
```

- [ ] **Step 3: Verify screens compile**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/app
npx tsc --noEmit src/screens/TitleScreen.tsx src/screens/GameScreen.tsx
```

Expected: No errors.

---

### Task 12: App root and wiring

**Files:**
- Modify: `app/App.tsx`

- [ ] **Step 1: Write the App root with game provider**

Write `app/App.tsx`:
```typescript
import React, { useState } from 'react';
import { SafeAreaView, StatusBar, StyleSheet } from 'react-native';
import { GameProvider, useGame } from './src/state/GameContext';
import TitleScreen from './src/screens/TitleScreen';
import GameScreen from './src/screens/GameScreen';
import { colors } from './src/theme/gildedAge';

function AppContent() {
  const { uiState, startGame } = useGame();
  const [gameStarted, setGameStarted] = useState(false);

  if (!gameStarted) {
    return (
      <TitleScreen
        onStart={() => {
          setGameStarted(true);
          startGame();
        }}
        loading={uiState.loading}
      />
    );
  }

  return <GameScreen />;
}

export default function App() {
  return (
    <GameProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />
        <AppContent />
      </SafeAreaView>
    </GameProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
```

- [ ] **Step 2: Verify full app compiles**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/app
npx tsc --noEmit
```

Expected: No errors across the entire project.

---

### Task 13: Image generation pipeline

**Files:**
- Create: `scripts/generate_assets.sh`

- [ ] **Step 1: Verify Ollama image model is available**

Run:
```bash
ollama list | grep -E "z-image|flux"
```

Expected: At least `x/z-image-turbo` appears in the list. If not, run:
```bash
ollama pull x/z-image-turbo
```

- [ ] **Step 2: Write the asset generation script**

Write `scripts/generate_assets.sh`:
```bash
#!/bin/bash
set -e

ASSETS_DIR="/Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/assets"
PORTRAITS="$ASSETS_DIR/portraits"
SCENES="$ASSETS_DIR/scenes"
DOCUMENTS="$ASSETS_DIR/documents"

mkdir -p "$PORTRAITS" "$SCENES" "$DOCUMENTS"

# === CHARACTER PORTRAITS (Z-Image Turbo) ===

echo "Generating character portraits..."

ollama run x/z-image-turbo \
  "Oil painting portrait of Frank Cowperwood, a 30-year-old American financier in 1860s Philadelphia. Striking gray eyes, light-brown mustache, well-dressed in a dark wool suit with vest and cravat. Calm, inscrutable expression. Medium build, erect posture. Standing in a richly appointed Victorian office with dark wood paneling and gaslight. Gilded Age portraiture style, John Singer Sargent influence." \
  > "$PORTRAITS/frank_cowperwood.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of Aileen Butler, a beautiful 20-year-old Irish-American woman in 1860s Philadelphia. Golden-red hair worn up with loose curls, large sparkling eyes, exquisite fair complexion, full throat and neck. Wearing an elegant emerald green silk evening gown with lace trim. Vibrant, passionate expression. Gilded Age portraiture style, John Singer Sargent influence." \
  > "$PORTRAITS/aileen_butler.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of Edward Butler, an elderly Irish-American political boss in 1860s Philadelphia. Large build, deep gray eyes under shaggy white brows, strong Irish features, large weathered hands resting on a desk. Wearing a dark broadcloth coat. Gruff, powerful, patriarchal presence. Gilded Age portraiture style." \
  > "$PORTRAITS/edward_butler.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of Lillian Cowperwood, a gentle woman in her late 30s in 1860s Philadelphia. Dark hair, soft features, wearing a modest cream-colored day dress with high collar. Tranquil, sweet expression tinged with melancholy. Gilded Age portraiture style." \
  > "$PORTRAITS/lillian_cowperwood.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of George Stener, a middle-aged man in 1860s Philadelphia. Pale, flaccid features, weak eyes, nervous expression. Wearing a slightly ill-fitting suit. Soft, worried look. Gilded Age portraiture style." \
  > "$PORTRAITS/george_stener.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of Henry Mollenhauer, an elderly German-American political boss in 1860s Philadelphia. Aristocratic bearing, cold intelligent eyes, immaculately dressed in dark suit with silk cravat. Detached, calculating expression. Gilded Age portraiture style." \
  > "$PORTRAITS/henry_mollenhauer.png"

ollama run x/z-image-turbo \
  "Oil painting portrait of Mark Simpson, a United States Senator in 1860s Philadelphia. Refined, cultured appearance, graying hair, wearing a fine dark suit. Art collector's discerning eye. Coldly courteous expression. Gilded Age portraiture style." \
  > "$PORTRAITS/mark_simpson.png"

# === SCENE ILLUSTRATIONS (Z-Image Turbo) ===

echo "Generating scene illustrations..."

ollama run x/z-image-turbo \
  "The Philadelphia Stock Exchange on Third Street, 1860s. Large chaotic trading floor filled with men in dark suits shouting and gesturing. High ceilings, gaslight fixtures, columns. Piles of paper, chalkboards with stock prices. Gilded Age financial district, dramatic lighting." \
  > "$SCENES/exchange_floor.png"

ollama run x/z-image-turbo \
  "Edward Butler's private study, 1860s Philadelphia. Dark wood paneling, leather chairs, heavy draperies, gaslight lamp on a massive desk. Shelves of leather-bound books. A powerful man's inner sanctum. Warm, ominous atmosphere." \
  > "$SCENES/butler_study.png"

ollama run x/z-image-turbo \
  "The Cowperwood mansion at 1937 Girard Avenue, Philadelphia, 1860s. Three-story gray-green stone townhouse with ornate ironwork, tall windows, gas lamps flanking the front door. Wealthy residential street in winter. Gilded Age affluence." \
  > "$SCENES/cowperwood_mansion.png"

ollama run x/z-image-turbo \
  "Eastern Penitentiary, Philadelphia, 1870s. Massive gray stone prison with 35-foot walls, radial wings extending like octopus tentacles. Guard towers, narrow slit windows. Stark, imposing, under gray winter sky." \
  > "$SCENES/eastern_penitentiary.png"

ollama run x/z-image-turbo \
  "A modest rented house on Tenth Street, Philadelphia, 1860s. Two-story brick row house with drawn curtains, gaslight glowing faintly inside. Anonymous, discreet. Evening atmosphere with wet cobblestone street." \
  > "$SCENES/tenth_street_house.png"

# === DOCUMENT PROPS (FLUX.2 Klein) ===

echo "Generating document props..."

ollama run x/flux2-klein \
  "A vintage 1860s stock certificate for the Philadelphia & Reading Railroad Company. Ornate engraved border, formal typography, official seals, signatures in brown ink, parchment paper texture. Period-authentic financial document." \
  > "$DOCUMENTS/stock_certificate.png"

ollama run x/flux2-klein \
  "Front page of the Philadelphia Inquirer newspaper, dated October 9, 1871. Headline about the Great Chicago Fire and financial panic. Dense columns of text, period typography, Victorian newspaper layout." \
  > "$DOCUMENTS/newspaper_chicago_fire.png"

ollama run x/flux2-klein \
  "A handwritten letter on cream stationery, 1860s. Elegant cursive script in brown ink. The letter is from Aileen Butler to Frank Cowperwood, expressing devotion. Romantic, secret correspondence aesthetic." \
  > "$DOCUMENTS/letter_aileen.png"

echo "All assets generated. Copying to app assets directory..."

# Copy to app assets for bundling
cp -r "$ASSETS_DIR/"* "/Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/app/assets/"

echo "Done."
```

- [ ] **Step 3: Make script executable**

Run:
```bash
chmod +x /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/scripts/generate_assets.sh
```

- [ ] **Step 4: Run asset generation (this step takes significant time — ~30+ minutes for all images)**

Run:
```bash
bash /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/scripts/generate_assets.sh
```

Expected: Each `ollama run` produces an image file. Verify:
```bash
ls -la /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/assets/portraits/
ls -la /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/assets/scenes/
ls -la /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/assets/documents/
```

Note: Z-Image Turbo generates one image per call. If images are unsatisfactory, re-run individual ollama commands with adjusted prompts.

---

### Task 14: End-to-end test

**Files:**
- Create: `backend/test_turn.py`

- [ ] **Step 1: Write end-to-end test script**

Write `backend/test_turn.py`:
```python
"""End-to-end test: start game, make 3 turns, verify state evolution."""
import json
from models import GameState, TurnRequest

initial_state = GameState()


def test_state_is_valid_json():
    """Verify GameState serializes to valid JSON."""
    raw = initial_state.model_dump_json()
    parsed = json.loads(raw)
    assert parsed["wealth"] == 25000
    assert parsed["reputation"] == 50
    assert parsed["scene_count"] == 0
    print("PASS: state serializes correctly")


def test_turn_request_roundtrips():
    """Verify TurnRequest serialization."""
    req = TurnRequest(
        session_id="test_session",
        state=initial_state,
        choice="START",
    )
    raw = req.model_dump_json()
    parsed = json.loads(raw)
    assert parsed["session_id"] == "test_session"
    assert parsed["choice"] == "START"
    print("PASS: TurnRequest serializes correctly")


def test_prompt_builder_output():
    """Verify prompt builder produces valid system prompt."""
    from prompt_builder import build_system_prompt

    prompt = build_system_prompt(initial_state, "START")
    assert len(prompt) > 1000
    assert "FRANK ALGERNON COWPERWOOD" in prompt
    assert "SOCIAL HIERARCHY" in prompt
    assert "NARRATIVE TONE" in prompt
    print(f"PASS: system prompt built ({len(prompt)} chars)")


if __name__ == "__main__":
    test_state_is_valid_json()
    test_turn_request_roundtrips()
    test_prompt_builder_output()
    print("\nAll tests passed.")
    print("\nNOTE: LLM integration test requires DEEPSEEK_API_KEY set and a running server.")
    print("To manually test the full loop:")
    print("  1. Start server: uvicorn main:app --port 8000")
    print("  2. curl -X POST http://localhost:8000/turn \\")
    print('       -H "Content-Type: application/json" \\')
    print(f'       -d \'{{"session_id":"test","state":{initial_state.model_dump_json()},"choice":"START"}}\'')
```

- [ ] **Step 2: Run the tests**

Run:
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/backend
python test_turn.py
```

Expected: All three tests pass.

---

### Task 15: Full integration verification

- [ ] **Step 1: Start backend server**

Run (in a terminal you'll keep open):
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/backend
export DEEPSEEK_API_KEY="your-key-here"
uvicorn main:app --port 8000
```

- [ ] **Step 2: Send a test turn**

Run:
```bash
curl -X POST http://localhost:8000/turn \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test_integration",
    "state": {
      "scene": "The Waterman & Co. Office",
      "chapter_phase": "rise",
      "date": "October 1853",
      "wealth": 25000,
      "cash": 5000,
      "reputation": 50,
      "legal_exposure": 0,
      "relationships": {},
      "active_threads": ["clerking_at_waterman"],
      "pending_events": [],
      "holdings": [],
      "scene_count": 0
    },
    "choice": "START"
  }'
```

Expected: JSON response containing `narrative`, `choices` (2-4 items), `state` (updated), `is_game_over`.

- [ ] **Step 3: Verify the response**

Check that:
- `narrative` is 1-3 paragraphs of Gilded Age prose
- `choices` has 2-4 options, each with `letter` and `text`
- `state.scene_count` is now 1
- `state.scene` has been updated to a new scene description
- Response is valid JSON that parses cleanly

- [ ] **Step 4: Send a second turn using the returned state**

Take the `state` from the response and send a new request with `choice: "A"`:
```bash
curl -X POST http://localhost:8000/turn \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test_integration",
    "state": <PASTE_STATE_FROM_STEP_2>,
    "choice": "A"
  }'
```

Expected: Second turn advances the story. `scene_count` becomes 2. The narrative reflects the consequence of choosing option A.

- [ ] **Step 5: Start Expo dev server**

Run (in another terminal):
```bash
cd /Users/stg_macmini/Library/CloudStorage/OneDrive-Personal/Codes/bildung_game/app
npx expo start --web --port 8081
```

Expected: Metro bundler starts. Open the displayed URL in a browser. You should see the Title Screen. Tap BEGIN — the app calls the backend and displays the first narrative scene with choices.

---

### Task 16: Gitignore and documentation

- [ ] **Step 1: Create .gitignore**

Write `.gitignore`:
```
# Python
__pycache__/
*.pyc
.venv/
venv/

# Node / Expo
node_modules/
.expo/
dist/

# Environment
.env
.env.local

# Superpowers
.superpowers/

# Assets (too large for git — regenerate with scripts/generate_assets.sh)
assets/

# OS
.DS_Store
Thumbs.db
```

- [ ] **Step 2: Document API for frontend reference**

The contract between frontend and backend:

**POST /turn**
- Request body: `{"session_id": string, "state": GameState, "choice": string}`
- Response body: `{"narrative": string, "choices": Choice[], "state": GameState, "scene_illustration": string|null, "character_portrait": string|null, "is_game_over": bool, "ending_type": string|null}`
- Choice: `{"letter": "A"|"B"|"C"|"D", "text": string, "hint": string|null}`
- GameState: full JSON as defined in `models.py`
- Error responses: `{"detail": string}` with HTTP 500

---

## Plan Completion Checklist

Before declaring this plan complete, verify:

- [ ] Backend starts and responds to `/health`
- [ ] Model serialization works (GameState ↔ JSON roundtrip)
- [ ] Prompt builder produces prompts with all sourcebook sections
- [ ] LLM client can call DeepSeek API (requires API key)
- [ ] `/turn` endpoint works end-to-end (requires API key)
- [ ] All TypeScript components compile without errors
- [ ] Expo app displays TitleScreen → tapping BEGIN sends request → displays narrative
- [ ] Ledger modal opens and displays state values
- [ ] Image assets are generated and placed in `app/assets/`
- [ ] `.gitignore` excludes generated assets, node_modules, and secrets
