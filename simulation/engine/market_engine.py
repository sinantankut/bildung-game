import random
import math
from typing import Optional
from models.market import StockState, BondState, RealEstateState, MacroState
from models.portfolio import Order, Position, TransactionRecord
from models.game_state import SimGameState
from data.companies import COMPANIES
from data.bonds import BONDS
from data.real_estate import NEIGHBORHOODS
from data.historical_events import SECTOR_GROWTH


class MarketEngine:
    """Core price calculation, order matching, and margin management."""

    def __init__(self):
        self.rng = random.Random()

    # ── Initialization ──────────────────────────────────────────────

    def create_initial_stocks(self) -> dict[str, StockState]:
        stocks = {}
        for c in COMPANIES:
            stocks[c["ticker"]] = StockState(
                ticker=c["ticker"],
                name=c["name"],
                sector=c["sector"],
                current_price=c["initial_price"],
                previous_price=c["initial_price"],
                base_volatility=c["base_volatility"],
                growth_trend=c["growth_trend"],
                beta=c["beta"],
                min_price=c["min_price"],
            )
        return stocks

    def create_initial_bonds(self) -> dict[str, BondState]:
        bonds = {}
        for b in BONDS:
            bonds[b["bond_id"]] = BondState(
                bond_id=b["bond_id"],
                name=b["name"],
                issuer=b["issuer"],
                face_value=b["face_value"],
                coupon_rate=b["coupon_rate"],
                maturity_years=b["maturity_years"],
                base_default_spread=b["base_default_spread"],
                current_price=b["face_value"],
                current_yield=b["coupon_rate"],
                previous_price=b["face_value"],
            )
        return bonds

    def create_initial_real_estate(self) -> dict[str, RealEstateState]:
        estates = {}
        for n in NEIGHBORHOODS:
            estates[n["neighborhood_id"]] = RealEstateState(
                neighborhood_id=n["neighborhood_id"],
                name=n["name"],
                base_price_per_sqft=n["base_price_per_sqft"],
                current_price_per_sqft=n["base_price_per_sqft"],
                annual_appreciation=n["annual_appreciation"],
                volatility=n["volatility"],
            )
        return estates

    # ── Macro ───────────────────────────────────────────────────────

    def update_macro(self, state: SimGameState):
        macro = state.macro
        regime = macro.economic_regime

        if regime == "expansion":
            macro.risk_free_rate = self._drift(macro.risk_free_rate, 0.055, 0.002, 0.03, 0.08)
            macro.inflation = self._drift(macro.inflation, 0.02, 0.001, 0.01, 0.05)
            macro.gdp_growth = self._drift(macro.gdp_growth, 0.04, 0.003, -0.02, 0.08)
        elif regime == "recession":
            macro.risk_free_rate = self._drift(macro.risk_free_rate, 0.04, 0.003, 0.02, 0.07)
            macro.inflation = self._drift(macro.inflation, 0.01, 0.002, 0.0, 0.04)
            macro.gdp_growth = self._drift(macro.gdp_growth, -0.02, 0.004, -0.06, 0.02)
        elif regime == "panic":
            macro.risk_free_rate = self._drift(macro.risk_free_rate, 0.03, 0.005, 0.01, 0.05)
            macro.inflation = self._drift(macro.inflation, -0.01, 0.003, -0.03, 0.02)
            macro.gdp_growth = self._drift(macro.gdp_growth, -0.06, 0.005, -0.10, 0.01)
        elif regime == "war":
            macro.risk_free_rate = self._drift(macro.risk_free_rate, 0.06, 0.003, 0.04, 0.09)
            macro.inflation = self._drift(macro.inflation, 0.08, 0.005, 0.03, 0.15)
            macro.gdp_growth = self._drift(macro.gdp_growth, 0.02, 0.005, -0.04, 0.08)

        macro.market_sentiment *= 0.90
        macro.market_sentiment += self.rng.gauss(0, 0.02)
        macro.market_sentiment = max(-1.0, min(1.0, macro.market_sentiment))

        if regime != "panic":
            macro.liquidity_index = self._drift(macro.liquidity_index, 0.75, 0.02, 0.1, 1.0)

    def _drift(self, current: float, target: float, speed: float, floor: float, ceiling: float) -> float:
        """Mean-reverting drift toward target."""
        new = current + (target - current) * speed + self.rng.gauss(0, speed * 0.5)
        return max(floor, min(ceiling, new))

    # ── Stock Pricing ───────────────────────────────────────────────

    def tick_stocks(self, state: SimGameState):
        macro = state.macro
        sector_growth = SECTOR_GROWTH.get(macro.economic_regime, SECTOR_GROWTH["expansion"])
        tick_fraction = 1.0 / 52.0

        for ticker, stock in state.stocks.items():
            sector_trend = sector_growth.get(stock.sector, 0.02)
            base = stock.growth_trend + sector_trend + macro.gdp_growth
            noise = self.rng.gauss(0, stock.base_volatility * math.sqrt(tick_fraction))
            sentiment = macro.market_sentiment * stock.beta * 0.002
            liquidity = (macro.liquidity_index - 0.5) * 0.003

            event_shock = 0.0
            for event_id in state.active_events:
                event_shock += self._event_price_impact(state, ticker, event_id)

            order_impact = self._order_flow_impact(state, ticker)

            price_change = base * tick_fraction + noise + sentiment + liquidity + event_shock + order_impact

            stock.previous_price = stock.current_price
            stock.current_price *= (1 + price_change)
            stock.current_price = max(stock.min_price, stock.current_price)
            stock.change_pct = ((stock.current_price - stock.previous_price) / stock.previous_price) * 100

            if ticker not in state.price_history:
                state.price_history[ticker] = []
            state.price_history[ticker].append(round(stock.current_price, 2))
            if len(state.price_history[ticker]) > 200:
                state.price_history[ticker].pop(0)

    def _event_price_impact(self, state: SimGameState, ticker: str, event_id: str) -> float:
        """Check if a historical event has a price shock for this ticker."""
        # Active events that still have unabsorbed shocks
        if event_id not in state.active_events:
            return 0.0

        from data.historical_events import HISTORICAL_EVENTS
        for evt in HISTORICAL_EVENTS:
            if evt["event_id"] == event_id:
                shock = evt.get("price_shocks", {}).get(ticker, 0)
                if shock != 0:
                    # Absorb the event shock gradually over several ticks
                    remaining = 1.0 - min(1.0, (state.tick_count - state.active_events.index(event_id) * 52) / 52)
                    return (shock / 100) * max(0, remaining) * 0.1
        return 0.0

    def _order_flow_impact(self, state: SimGameState, ticker: str) -> float:
        """Player orders create small price pressure."""
        total = 0.0
        for order in state.pending_orders:
            if order.ticker == ticker and order.asset_type == "stock":
                stock = state.stocks.get(ticker)
                if stock:
                    notional = order.quantity * stock.current_price
                    if notional > 0:
                        impact = (notional / (stock.current_price * stock.outstanding_shares)) * 0.1
                        total += impact if order.side == "buy" else -impact
        return total

    # ── Bond Pricing ────────────────────────────────────────────────

    def tick_bonds(self, state: SimGameState):
        macro = state.macro
        tick_fraction = 1.0 / 52.0

        for bond_id, bond in state.bonds.items():
            bond_def = next((b for b in BONDS if b["bond_id"] == bond_id), None)
            if not bond_def:
                continue

            default_spread = bond.base_default_spread
            for event_id in state.active_events:
                if event_id == "panic_1873" and bond_id == "NPR8":
                    default_spread = 0.50
                elif event_id == "panic_1873" and bond_id == "PHL6":
                    default_spread = 0.15
                elif event_id in ("panic_1857", "panic_1873"):
                    default_spread *= 3.0
                elif event_id == "chicago_fire":
                    default_spread *= 2.0

            liquidity_spread = (1.0 - macro.liquidity_index) * 0.05
            yield_rate = macro.risk_free_rate + default_spread + liquidity_spread
            yield_rate = max(0.001, min(0.50, yield_rate))

            noise = self.rng.gauss(0, 0.001)

            if bond.coupon_rate > 0 and yield_rate > 0:
                theoretical_price = (bond.coupon_rate / yield_rate) * bond.face_value
            else:
                theoretical_price = bond.face_value

            bond.previous_price = bond.current_price
            bond.current_price = theoretical_price * (1 + noise)
            bond.current_price = max(10.0, bond.current_price)
            bond.current_yield = bond.coupon_rate * bond.face_value / bond.current_price
            bond.change_pct = ((bond.current_price - bond.previous_price) / bond.previous_price) * 100

            bond.years_remaining = max(0, bond.years_remaining - tick_fraction)

            if bond_id not in state.price_history:
                state.price_history[bond_id] = []
            state.price_history[bond_id].append(round(bond.current_price, 2))
            if len(state.price_history[bond_id]) > 200:
                state.price_history[bond_id].pop(0)

    # ── Real Estate Pricing ─────────────────────────────────────────

    def tick_real_estate(self, state: SimGameState):
        tick_fraction = 1.0 / 52.0

        for nid, estate in state.real_estate.items():
            trend = estate.annual_appreciation * tick_fraction
            noise = self.rng.gauss(0, estate.volatility * math.sqrt(tick_fraction))
            sentiment = state.macro.market_sentiment * 0.002
            liquidity = (state.macro.liquidity_index - 0.5) * 0.003

            estate.previous_price_per_sqft = estate.current_price_per_sqft
            estate.current_price_per_sqft *= (1 + trend + noise + sentiment + liquidity)
            estate.current_price_per_sqft = max(1.0, estate.current_price_per_sqft)
            estate.change_pct = ((estate.current_price_per_sqft - estate.previous_price_per_sqft)
                                 / estate.previous_price_per_sqft) * 100

    # ── Order Processing ────────────────────────────────────────────

    def process_orders(self, state: SimGameState):
        for order in list(state.pending_orders):
            if order.asset_type == "stock":
                self._execute_stock_order(state, order)
            elif order.asset_type == "bond":
                self._execute_bond_order(state, order)
            elif order.asset_type == "real_estate":
                self._execute_estate_order(state, order)
        state.pending_orders.clear()

    def _execute_stock_order(self, state: SimGameState, order: Order):
        stock = state.stocks.get(order.ticker)
        if not stock:
            return
        price = stock.current_price
        # Apply CUNNING edge: better prices for high-CUNNING players
        edge = self.get_trade_price_edge(state, order.side)
        if order.side == "buy":
            price *= (1.0 - edge)
        else:
            price *= (1.0 + edge)
        if order.order_type == "limit" and order.limit_price:
            if order.side == "buy" and price > order.limit_price:
                return
            if order.side == "sell" and price < order.limit_price:
                return

        total = price * order.quantity
        pos_key = f"stock_{order.ticker}"

        if order.side == "buy":
            if state.cash < total:
                state.event_log.append({"date": state.current_date, "text": f"Order failed: insufficient cash for {order.quantity} {order.ticker} at ${price:.2f}"})
                return
            state.cash -= total
            if pos_key in state.positions:
                pos = state.positions[pos_key]
                pos.avg_cost = ((pos.avg_cost * pos.quantity) + total) / (pos.quantity + order.quantity)
                pos.quantity += order.quantity
            else:
                state.positions[pos_key] = Position(
                    ticker=order.ticker, name=stock.name, asset_type="stock",
                    quantity=order.quantity, avg_cost=price, current_price=price,
                    market_value=total,
                )
        else:
            if pos_key not in state.positions or state.positions[pos_key].quantity < order.quantity:
                state.event_log.append({"date": state.current_date, "text": f"Order failed: insufficient shares of {order.ticker}"})
                return
            pos = state.positions[pos_key]
            state.cash += total
            pos.quantity -= order.quantity
            if pos.quantity <= 0:
                del state.positions[pos_key]

        state.transaction_log.append(TransactionRecord(
            transaction_id=f"tx_{state.tick_count}_{order.ticker}",
            date=state.current_date, ticker=order.ticker, asset_type="stock",
            side=order.side, quantity=order.quantity, price=price, total=total,
        ))
        state.event_log.append({"date": state.current_date, "text": f"{order.side.upper()} {order.quantity} {order.ticker} at ${price:.2f} (${total:,.0f})"})

    def _execute_bond_order(self, state: SimGameState, order: Order):
        bond = state.bonds.get(order.ticker)
        if not bond:
            return
        price = bond.current_price
        total = price * order.quantity
        pos_key = f"bond_{order.ticker}"

        if order.side == "buy":
            if state.cash < total:
                state.event_log.append({"date": state.current_date, "text": f"Order failed: insufficient cash"})
                return
            state.cash -= total
            if pos_key in state.positions:
                pos = state.positions[pos_key]
                pos.avg_cost = ((pos.avg_cost * pos.quantity) + total) / (pos.quantity + order.quantity)
                pos.quantity += order.quantity
            else:
                state.positions[pos_key] = Position(
                    ticker=order.ticker, name=bond.name, asset_type="bond",
                    quantity=order.quantity, avg_cost=price, current_price=price,
                    market_value=total,
                )
        else:
            if pos_key not in state.positions or state.positions[pos_key].quantity < order.quantity:
                state.event_log.append({"date": state.current_date, "text": f"Order failed: insufficient bonds"})
                return
            pos = state.positions[pos_key]
            state.cash += total
            pos.quantity -= order.quantity
            if pos.quantity <= 0:
                del state.positions[pos_key]

        state.transaction_log.append(TransactionRecord(
            transaction_id=f"tx_{state.tick_count}_{order.ticker}",
            date=state.current_date, ticker=order.ticker, asset_type="bond",
            side=order.side, quantity=order.quantity, price=price, total=total,
        ))

    def _execute_estate_order(self, state: SimGameState, order: Order):
        estate = state.real_estate.get(order.ticker)
        if not estate:
            return
        sqft = 2000
        price_per = estate.current_price_per_sqft
        total = price_per * sqft
        pos_key = f"estate_{order.ticker}"

        if order.side == "buy":
            if state.cash < total:
                state.event_log.append({"date": state.current_date, "text": f"Order failed: insufficient cash"})
                return
            state.cash -= total
            state.positions[pos_key] = Position(
                ticker=order.ticker, name=estate.name, asset_type="real_estate",
                quantity=sqft, avg_cost=price_per, current_price=price_per,
                market_value=total,
            )
        else:
            if pos_key not in state.positions:
                state.event_log.append({"date": state.current_date, "text": f"Order failed: no property to sell"})
                return
            pos = state.positions[pos_key]
            sale_total = pos.current_price * pos.quantity
            state.cash += sale_total
            del state.positions[pos_key]

        state.transaction_log.append(TransactionRecord(
            transaction_id=f"tx_{state.tick_count}_{order.ticker}",
            date=state.current_date, ticker=order.ticker, asset_type="real_estate",
            side=order.side, quantity=sqft, price=price_per, total=total,
        ))

    # ── Portfolio ───────────────────────────────────────────────────

    def update_portfolio(self, state: SimGameState):
        portfolio_value = 0.0
        for key, pos in state.positions.items():
            if pos.asset_type == "stock":
                stock = state.stocks.get(pos.ticker)
                if stock:
                    pos.current_price = stock.current_price
            elif pos.asset_type == "bond":
                bond = state.bonds.get(pos.ticker)
                if bond:
                    pos.current_price = bond.current_price
            elif pos.asset_type == "real_estate":
                estate = state.real_estate.get(pos.ticker)
                if estate:
                    pos.current_price = estate.current_price_per_sqft

            pos.market_value = pos.current_price * pos.quantity
            pos.unrealized_pnl = pos.market_value - (pos.avg_cost * pos.quantity)
            if pos.avg_cost > 0:
                pos.unrealized_pnl_pct = (pos.current_price - pos.avg_cost) / pos.avg_cost * 100
            portfolio_value += pos.market_value

        state.net_worth = state.cash + portfolio_value - state.loan_balance

    # ── Margin ──────────────────────────────────────────────────────

    def check_margin(self, state: SimGameState):
        """Check if margin calls are needed. STEEL stat prevents forced liquidation."""
        if state.loan_balance <= 0:
            return
        portfolio_val = state.net_worth - state.cash
        # STEEL 30+ prevents forced liquidation
        steel = state.attributes.STEEL
        if steel >= 30:
            return
        if state.loan_balance > portfolio_val * 1.5 and portfolio_val > 0:
            state.event_log.append({"date": state.current_date, "text": "MARGIN CALL: Loan exceeds collateral. Liquidate positions or deposit cash."})
            if steel < 15:
                self._force_partial_liquidation(state)

    def _force_partial_liquidation(self, state: SimGameState):
        """Sell 50% of positions when STEEL is too low during margin stress."""
        for key in list(state.positions.keys()):
            pos = state.positions[key]
            if pos.asset_type == "stock":
                stock = state.stocks.get(pos.ticker)
                if stock:
                    sell_qty = pos.quantity * 0.5
                    proceeds = stock.current_price * sell_qty
                    state.cash += proceeds
                    pos.quantity -= sell_qty
                    if pos.quantity <= 0:
                        del state.positions[key]
                    state.event_log.append({"date": state.current_date, "text": f"FORCED SALE: Liquidated {sell_qty:.0f} {pos.ticker} at ${stock.current_price:.2f}"})

    # ── Attribute-Gated Modifiers ───────────────────────────────────

    def get_effective_credit(self, state: SimGameState) -> float:
        """CHARISMA increases max credit. Base + 20% at 40, +50% at 70."""
        base = state.max_credit
        charisma = state.attributes.CHARISMA
        if charisma >= 70:
            return base * 1.5
        elif charisma >= 40:
            return base * 1.2
        return base

    def get_trade_price_edge(self, state: SimGameState, side: str) -> float:
        """CUNNING gives better trade prices. 0.5% per point above 30."""
        cunning = state.attributes.CUNNING
        if cunning < 30:
            return 0.0
        edge = (cunning - 30) * 0.0005  # 0.5% per point above 30, max ~3.5%
        # Buy: edge reduces price. Sell: edge increases price.
        return edge

    def get_history_weeks(self, state: SimGameState) -> int:
        """ACUMEN determines visible price history length."""
        acumen = state.attributes.ACUMEN
        if acumen >= 80:
            return 200
        elif acumen >= 60:
            return 100
        elif acumen >= 30:
            return 50
        return 20

    def has_trend_indicator(self, state: SimGameState) -> bool:
        """ACUMEN 60+ shows trend line on charts."""
        return state.attributes.ACUMEN >= 60

    def get_market_insight(self, state: SimGameState) -> str:
        """ACUMEN 80+ provides text hints about market direction."""
        if state.attributes.ACUMEN < 80:
            return ""
        macro = state.macro
        if macro.economic_regime == "panic":
            return "The market is in panic. Historically, the boldest fortunes are made at the bottom."
        elif macro.market_sentiment < -0.5:
            return "Fear dominates the exchange. Consider what assets others are selling too cheaply."
        elif macro.liquidity_index < 0.3:
            return "Credit is scarce. Cash is king — those who have it can name their price."
        elif macro.market_sentiment > 0.5:
            return "Euphoria on Third Street. Remember: the last buyers in a boom are the first to be wiped out."
        return "Markets are steady. Patience and careful selection will be rewarded."
