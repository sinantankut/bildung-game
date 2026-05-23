from pydantic import BaseModel
from typing import Literal, Optional


class EventEffect(BaseModel):
    ticker: Optional[str] = None
    price_shock_pct: float = 0.0
    macro_changes: dict = {}
    reputation_change: int = 0
    legal_exposure_change: int = 0
    description: str = ""


class HistoricalEventSpec(BaseModel):
    event_id: str
    name: str
    trigger_type: Literal["date", "conditional"]
    trigger_date: str = ""
    trigger_window_days: int = 7
    conditions: dict = {}
    effects: list[EventEffect] = []
    narrative_template: str = ""
    is_inevitable: bool = True
    intensity: Literal["minor", "medium", "major", "cataclysmic"] = "medium"


class NarrativeTrigger(BaseModel):
    trigger_type: Literal[
        "historical_event", "portfolio_milestone", "market_event",
        "date_milestone", "relationship_event", "player_action",
    ]
    event_id: str = ""
    milestone: str = ""
    intensity: Literal["minor", "medium", "major", "cataclysmic"] = "medium"
    context: dict = {}


class NarrativeResult(BaseModel):
    narrative: str = ""
    scene_illustration: Optional[str] = None
    character_portrait: Optional[str] = None
    choices: list = []


class StateDelta(BaseModel):
    cash: float = 0.0
    reputation: int = 0
    legal_exposure: int = 0
    leverage_gauge: int = 0
    scandal_counter: int = 0
    relationship_changes: dict = {}
    holdings_add: list = []
    holdings_remove: list[str] = []
    active_threads_add: list[str] = []
    active_threads_remove: list[str] = []


class EventChoice(BaseModel):
    letter: str
    text: str
    hint: str = ""
    narrative_outcome: str = ""
    attribute_deltas: dict = {}
    state_deltas: StateDelta = StateDelta()
    trait_change: Optional[str] = None
    trait_remove: Optional[str] = None


class NarrativeEvent(BaseModel):
    event_id: str
    title: str
    chapter: str = "rise"
    trigger_date: str = ""
    trigger_window_days: int = 14
    location: str = ""
    scene_illustration: Optional[str] = None
    character_portrait: Optional[str] = None
    narrative: str = ""
    choices: list[EventChoice] = []
    next_event_id: str = ""
    prerequisites: dict = {}
