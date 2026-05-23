from pydantic import BaseModel, Field
from typing import Optional, Literal
from .market import StockState, BondState, RealEstateState, MacroState
from .portfolio import Position, Order, TransactionRecord
from .events import NarrativeResult, NarrativeTrigger, NarrativeEvent


class RelationshipState(BaseModel):
    name: str
    affection: int = 50
    trust: int = 50
    status: str = "neutral"
    faction: str = ""


class FactionStanding(BaseModel):
    faction_id: str
    name: str
    standing: int = Field(default=50, ge=0, le=100)


class CharacterAttributes(BaseModel):
    ACUMEN: int = Field(default=35, ge=0, le=100)
    CUNNING: int = Field(default=25, ge=0, le=100)
    CHARISMA: int = Field(default=30, ge=0, le=100)
    STEEL: int = Field(default=20, ge=0, le=100)
    ERUDITION: int = Field(default=15, ge=0, le=100)

    def get(self, key: str) -> int:
        return getattr(self, key, 0)

    def apply_deltas(self, deltas: dict[str, int]):
        for key, delta in deltas.items():
            if hasattr(self, key):
                current = getattr(self, key)
                setattr(self, key, max(0, min(100, current + delta)))


class SimGameState(BaseModel):
    session_id: str = ""
    player_name: str = "Frank Cowperwood"
    player_age: int = 13
    current_date: str = "1850-06-15"
    tick_count: int = 0
    game_speed: int = 1
    paused: bool = True

    cash: float = 100.0
    loan_balance: float = 0.0
    max_credit: float = 500.0
    net_worth: float = 100.0

    positions: dict[str, Position] = {}
    pending_orders: list[Order] = []
    transaction_log: list[TransactionRecord] = []

    stocks: dict[str, StockState] = {}
    bonds: dict[str, BondState] = {}
    real_estate: dict[str, RealEstateState] = {}

    macro: MacroState = MacroState()

    reputation: int = 25
    legal_exposure: int = 0
    chapter_phase: str = "rise"

    attributes: CharacterAttributes = CharacterAttributes()
    traits: list[str] = []
    leverage_gauge: int = Field(default=0, ge=0, le=100)
    scandal_counter: int = Field(default=0, ge=0, le=100)

    relationships: dict[str, RelationshipState] = {}
    factions: dict[str, FactionStanding] = {}

    active_events: list[str] = []
    completed_events: list[str] = []
    completed_narrative_events: list[str] = []

    price_history: dict[str, list[float]] = {}
    event_log: list[dict] = []

    pending_narrative: Optional[NarrativeResult] = None
    pending_narrative_trigger: Optional[NarrativeTrigger] = None
    pending_narrative_event: Optional[NarrativeEvent] = None
    pending_event_choices: list = []
