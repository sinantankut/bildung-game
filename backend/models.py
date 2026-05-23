"""Shared data models for game state, requests, and responses."""
from pydantic import BaseModel, Field
from typing import Optional


class Relationship(BaseModel):
    affection: int = Field(default=50, ge=-100, le=100)
    trust: int = Field(default=50, ge=-100, le=100)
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
