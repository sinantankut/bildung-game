from pydantic import BaseModel
from typing import Literal, Optional, Any


class TickUpdate(BaseModel):
    date: str
    tick_count: int
    stocks: list[dict] = []
    bonds: list[dict] = []
    real_estate: list[dict] = []
    portfolio: dict = {}
    macro: dict = {}
    events: list[dict] = []
    reputation: int = 50
    legal_exposure: int = 0


class GameStateMessage(BaseModel):
    type: str = "game_state"
    payload: dict = {}


class NarrativeEventMessage(BaseModel):
    type: str = "narrative_event"
    payload: dict = {}


class AlertMessage(BaseModel):
    type: str = "alert"
    payload: dict = {}


class ErrorMessage(BaseModel):
    type: str = "error"
    payload: dict = {}


class ClientMessage(BaseModel):
    type: str
    payload: dict = {}


class ServerMessage(BaseModel):
    type: str
    payload: dict = {}
