"""AI Narrator — calls DeepSeek LLM for narrative seasoning on major events."""

import os
import json
import asyncio
from typing import Optional
from pathlib import Path
from dotenv import load_dotenv

from models.events import NarrativeTrigger, NarrativeResult


load_dotenv(Path(__file__).parent.parent.parent / "backend" / ".env")

SOURCEBOOK_DIR = Path(__file__).parent.parent.parent / "backend" / "sourcebook"


def _read_sourcebook(name: str) -> str:
    path = SOURCEBOOK_DIR / f"{name}.txt"
    if path.exists():
        return path.read_text()
    return ""


class AINarrator:
    """Generates Dreiser-style narrative prose for significant game events."""

    def __init__(self):
        self._sourcebook = {
            "characters": _read_sourcebook("characters"),
            "world_rules": _read_sourcebook("world_rules"),
            "tone": _read_sourcebook("tone"),
        }
        self._client = None
        self._debounce_ticks = 0
        self._last_narrative_tick = -100

    @property
    def client(self):
        if self._client is None:
            from openai import OpenAI
            api_key = os.environ.get("DEEPSEEK_API_KEY", "")
            if not api_key:
                return None
            self._client = OpenAI(api_key=api_key, base_url="https://api.deepseek.com")
        return self._client

    def should_narrate(self, trigger: Optional[NarrativeTrigger], tick_count: int) -> bool:
        if trigger is None:
            return False
        if trigger.intensity not in ("major", "cataclysmic"):
            return False
        if tick_count - self._last_narrative_tick < 12:  # ~quarter-year debounce
            return False
        return True

    async def generate(self, trigger: NarrativeTrigger, state_summary: dict) -> NarrativeResult:
        """Generate narrative for a triggered event. Runs async, does not block simulation."""
        self._last_narrative_tick = state_summary.get("tick_count", 0)

        if not self.client:
            return NarrativeResult(
                narrative=trigger.context.get("narrative_template", ""),
            )

        system = self._build_system_prompt()
        user = self._build_user_prompt(trigger, state_summary)

        try:
            loop = asyncio.get_event_loop()
            response = await loop.run_in_executor(
                None,
                lambda: self.client.chat.completions.create(
                    model="deepseek-chat",
                    messages=[
                        {"role": "system", "content": system},
                        {"role": "user", "content": user},
                    ],
                    temperature=0.7,
                    max_tokens=512,
                    response_format={"type": "json_object"},
                ),
            )
            data = json.loads(response.choices[0].message.content)
            return NarrativeResult(
                narrative=data.get("narrative", ""),
                scene_illustration=data.get("scene_illustration"),
                character_portrait=data.get("character_portrait"),
            )
        except Exception as e:
            return NarrativeResult(
                narrative=trigger.context.get("narrative_template", f"A significant event has occurred: {e}"),
            )

    def _build_system_prompt(self) -> str:
        return f"""You are the narrator for "The Financier RPG," a market simulation game set in Gilded Age Philadelphia (1854-1876). You write in the naturalistic style of Theodore Dreiser.

{self._sourcebook["tone"][:2000]}

## Characters
{self._sourcebook["characters"][:1500]}

## World Context
{self._sourcebook["world_rules"][:1500]}

Respond with a JSON object:
```json
{{
  "narrative": "1-2 paragraphs of Dreiser-style prose describing what just happened and its significance. Include sensory detail, social context, and the emotional register of the moment.",
  "scene_illustration": "filename.png or null",
  "character_portrait": "filename.png or null"
}}
```

Available illustrations: "bank_interior.png", "exchange_floor.png", "butler_study.png", "cowperwood_mansion.png", "eastern_penitentiary.png", "tenth_street_house.png".
Available portraits: "frank_cowperwood.png", "aileen_butler.png", "edward_butler.png", "lillian_cowperwood.png", "george_stener.png", "henry_mollenhauer.png", "mark_simpson.png"."""

    def _build_user_prompt(self, trigger: NarrativeTrigger, state: dict) -> str:
        template = trigger.context.get("narrative_template", "A significant event has occurred.")
        return f"""A major event has just occurred in the simulation:

**Event**: {trigger.context.get('name', 'Unknown Event')}
**Date**: {state.get('date', 'Unknown')}
**Intensity**: {trigger.intensity}

**Current State**:
- Net Worth: ${state.get('net_worth', 0):,.0f}
- Cash: ${state.get('cash', 0):,.0f}
- Reputation: {state.get('reputation', 50)}/100
- Legal Exposure: {state.get('legal_exposure', 0)}/100
- Chapter Phase: {state.get('chapter_phase', 'unknown')}

**Historical Context**:
{template}

Write 1-2 paragraphs of narrative prose describing this moment. Ground it in Dreiser's naturalistic style. Focus on the social and economic implications for Frank Cowperwood. Include sensory details of Philadelphia in this era."""
