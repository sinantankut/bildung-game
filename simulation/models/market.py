from pydantic import BaseModel, Field
from typing import Literal


class StockState(BaseModel):
    ticker: str
    name: str
    sector: str
    current_price: float
    previous_price: float = 0.0
    change_pct: float = 0.0
    base_volatility: float = 0.05
    growth_trend: float = 0.0
    beta: float = 1.0
    min_price: float = 1.0
    outstanding_shares: int = 100_000


class BondState(BaseModel):
    bond_id: str
    name: str
    issuer: str
    face_value: float = 1000.0
    coupon_rate: float = 0.05
    maturity_years: int = 20
    years_remaining: int = 20
    base_default_spread: float = 0.01
    current_price: float = 1000.0
    current_yield: float = 0.05
    previous_price: float = 1000.0
    change_pct: float = 0.0


class RealEstateState(BaseModel):
    neighborhood_id: str
    name: str
    base_price_per_sqft: float
    current_price_per_sqft: float
    annual_appreciation: float = 0.01
    volatility: float = 0.02
    previous_price_per_sqft: float = 0.0
    change_pct: float = 0.0


class MacroState(BaseModel):
    economic_regime: Literal["expansion", "recession", "panic", "war"] = "expansion"
    risk_free_rate: float = 0.05
    inflation: float = 0.02
    market_sentiment: float = Field(default=0.0, ge=-1.0, le=1.0)
    liquidity_index: float = Field(default=0.8, ge=0.0, le=1.0)
    gdp_growth: float = 0.03
