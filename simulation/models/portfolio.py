from pydantic import BaseModel, Field
from typing import Literal, Optional
from datetime import datetime


class Position(BaseModel):
    ticker: str
    name: str
    asset_type: Literal["stock", "bond", "real_estate"]
    quantity: float
    avg_cost: float
    current_price: float
    market_value: float
    unrealized_pnl: float = 0.0
    unrealized_pnl_pct: float = 0.0


class Order(BaseModel):
    order_id: str
    ticker: str
    asset_type: Literal["stock", "bond", "real_estate"]
    side: Literal["buy", "sell"]
    quantity: float
    order_type: Literal["market", "limit"] = "market"
    limit_price: Optional[float] = None


class TransactionRecord(BaseModel):
    transaction_id: str
    date: str
    ticker: str
    asset_type: Literal["stock", "bond", "real_estate"]
    side: Literal["buy", "sell"]
    quantity: float
    price: float
    total: float
