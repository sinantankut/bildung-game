import asyncio
import time
import json
import os
from typing import Optional
from datetime import date, timedelta
from fastapi import WebSocket
from models.game_state import SimGameState, CharacterAttributes
from models.messages import TickUpdate
from models.portfolio import Order, Position
from engine.market_engine import MarketEngine
from engine.event_engine import EventEngine
from engine.ai_narrator import AINarrator
from data.character import STARTING_ATTRIBUTES


class GameLoop:
    """Core simulation orchestrator. Runs the tick loop and manages connections."""

    TICK_DURATION = 2.0

    def __init__(self):
        self.state: Optional[SimGameState] = None
        self.market: MarketEngine = MarketEngine()
        self.events: EventEngine = EventEngine()
        self.narrator: AINarrator = AINarrator()
        self.connections: set[WebSocket] = set()
        self._running = False
        self._task: Optional[asyncio.Task] = None
        self._narrative_events: list[dict] = []
        self._load_narrative_events()

    def _load_narrative_events(self):
        path = os.path.join(os.path.dirname(__file__), "..", "data", "narrative_events.json")
        if os.path.exists(path):
            try:
                with open(path) as f:
                    data = json.load(f)
                    self._narrative_events = data.get("events", [])
            except Exception:
                self._narrative_events = []

    def create_game(self, session_id: str = "default") -> SimGameState:
        state = SimGameState(
            session_id=session_id,
            current_date="1850-06-15",
            player_age=13,
            paused=True,
            cash=100.0,
            net_worth=100.0,
            max_credit=500.0,
            reputation=25,
            chapter_phase="rise",
            attributes=CharacterAttributes(**STARTING_ATTRIBUTES),
            stocks=self.market.create_initial_stocks(),
            bonds=self.market.create_initial_bonds(),
            real_estate=self.market.create_initial_real_estate(),
        )
        state.event_log.append({
            "date": "1850-06-15",
            "text": "Philadelphia, June 1850. You are Frank Algernon Cowperwood, age 13. Your father is a cashier at the Third National Bank. Today, there is an auction on Front Street.",
        })
        self.state = state
        self._fire_narrative_event(state, "rise_01_soap_auction")
        return state

    def _fire_narrative_event(self, state: SimGameState, event_id: str):
        """Look up a narrative event by ID, set it as pending, and broadcast to clients."""
        for evt in self._narrative_events:
            if evt.get("event_id") == event_id:
                from models.events import NarrativeEvent, EventChoice
                choices = [EventChoice(**c) for c in evt.get("choices", [])]
                ne = NarrativeEvent(
                    event_id=evt["event_id"],
                    title=evt.get("title", ""),
                    chapter=evt.get("chapter", "rise"),
                    trigger_date=evt.get("trigger_date", ""),
                    location=evt.get("location", ""),
                    scene_illustration=evt.get("scene_illustration"),
                    character_portrait=evt.get("character_portrait"),
                    narrative=evt.get("narrative", ""),
                    choices=choices,
                    next_event_id=evt.get("next_event_id", ""),
                )
                state.pending_narrative_event = ne
                state.pending_event_choices = [c.model_dump() for c in choices]
                state.paused = True
                # Broadcast to all connected clients
                asyncio.create_task(self.broadcast({
                    "type": "narrative_event",
                    "payload": {
                        "event_id": ne.event_id,
                        "title": ne.title,
                        "chapter": ne.chapter,
                        "location": ne.location,
                        "scene_illustration": ne.scene_illustration,
                        "character_portrait": ne.character_portrait,
                        "narrative": ne.narrative,
                        "choices": [c.model_dump() for c in choices],
                    },
                }))
                return
        # Fallback: if event not in library, generate a placeholder
        from models.events import NarrativeEvent, EventChoice, StateDelta
        fallback = NarrativeEvent(
            event_id=event_id,
            title="A Moment of Decision",
            narrative="The world turns, and Frank Cowperwood must decide his path.",
            choices=[
                EventChoice(
                    letter="A", text="Proceed with caution.",
                    narrative_outcome="Frank moved carefully.",
                    attribute_deltas={"ACUMEN": 2, "STEEL": 1},
                ),
                EventChoice(
                    letter="B", text="Act boldly.",
                    narrative_outcome="Frank seized the moment.",
                    attribute_deltas={"CUNNING": 2, "CHARISMA": 1},
                ),
            ],
        )
        state.pending_narrative_event = fallback
        state.pending_event_choices = [c.model_dump() for c in fallback.choices]
        state.paused = True

    async def run(self):
        self._running = True
        while self._running:
            if not self.state:
                await asyncio.sleep(0.1)
                continue

            if self.state.paused:
                await asyncio.sleep(0.1)
                continue

            tick_start = time.monotonic()

            try:
                self._tick()
            except Exception as e:
                if self.state:
                    self.state.event_log.append({"date": self.state.current_date, "text": f"Simulation error: {e}"})

            await self._broadcast_tick()

            self._check_narrative_events()

            trigger = self.state.pending_narrative_trigger if self.state else None
            if trigger and self.narrator.should_narrate(trigger, self.state.tick_count):
                summary = {
                    "date": self.state.current_date,
                    "tick_count": self.state.tick_count,
                    "net_worth": self.state.net_worth,
                    "cash": self.state.cash,
                    "reputation": self.state.reputation,
                    "legal_exposure": self.state.legal_exposure,
                    "chapter_phase": self.state.chapter_phase,
                }
                asyncio.create_task(self._generate_and_broadcast(trigger, summary))
            if self.state:
                self.state.pending_narrative_trigger = None

            elapsed = time.monotonic() - tick_start
            sleep_time = max(0, self.TICK_DURATION / self.state.game_speed - elapsed)
            await asyncio.sleep(sleep_time)

    def _tick(self):
        state = self.state
        current = date.fromisoformat(state.current_date)
        current += timedelta(weeks=1)
        state.current_date = current.isoformat()
        state.tick_count += 1

        year = current.year
        state.player_age = year - 1837
        if current.month >= 10:
            state.player_age += 1

        self.events.check_events(state)
        self.market.update_macro(state)
        self.market.tick_stocks(state)
        self.market.tick_bonds(state)
        self.market.tick_real_estate(state)
        self.market.process_orders(state)
        self.market.update_portfolio(state)
        self.market.check_margin(state)

        if state.tick_count % 52 == 0:
            self._cleanup_events(state)

    def _check_narrative_events(self):
        state = self.state
        if not state or state.pending_narrative_event is not None:
            return

        for evt in self._narrative_events:
            eid = evt.get("event_id", "")
            if eid in state.completed_narrative_events:
                continue
            trig_date = evt.get("trigger_date", "")
            window = evt.get("trigger_window_days", 14)
            try:
                td = date.fromisoformat(trig_date)
                current = date.fromisoformat(state.current_date)
                if td - timedelta(days=window) <= current <= td + timedelta(days=window):
                    self._fire_narrative_event(state, eid)
                    return
            except (ValueError, TypeError):
                continue

    def _cleanup_events(self, state: SimGameState):
        recent = state.completed_events[-8:] if len(state.completed_events) > 8 else state.completed_events
        state.active_events = [e for e in state.active_events if e in recent]

    # ── Broadcasts ──────────────────────────────────────────────────

    async def _broadcast_tick(self):
        if not self.state:
            return
        state = self.state

        stocks_data = [
            {"ticker": s.ticker, "name": s.name, "sector": s.sector,
             "price": round(s.current_price, 2), "change_pct": round(s.change_pct, 2)}
            for s in state.stocks.values()
        ]
        bonds_data = [
            {"bond_id": b.bond_id, "name": b.name, "issuer": b.issuer,
             "price": round(b.current_price, 2), "yield": round(b.current_yield, 4),
             "change_pct": round(b.change_pct, 2)}
            for b in state.bonds.values()
        ]
        portfolio_data = {
            "cash": round(state.cash, 2),
            "net_worth": round(state.net_worth, 2),
            "loan_balance": round(state.loan_balance, 2),
            "positions": [
                {"ticker": p.ticker, "name": p.name, "asset_type": p.asset_type,
                 "quantity": p.quantity, "avg_cost": round(p.avg_cost, 2),
                 "current_price": round(p.current_price, 2),
                 "market_value": round(p.market_value, 2),
                 "unrealized_pnl": round(p.unrealized_pnl, 2),
                 "unrealized_pnl_pct": round(p.unrealized_pnl_pct, 2)}
                for p in state.positions.values()
            ],
        }

        message = {
            "type": "tick_update",
            "payload": {
                "date": state.current_date,
                "tick_count": state.tick_count,
                "game_speed": state.game_speed,
                "paused": state.paused,
                "player_age": state.player_age,
                "stocks": stocks_data,
                "bonds": bonds_data,
                "portfolio": portfolio_data,
                "macro": {
                    "regime": state.macro.economic_regime,
                    "sentiment": round(state.macro.market_sentiment, 3),
                    "liquidity": round(state.macro.liquidity_index, 3),
                },
                "events": state.event_log[-10:],
                "reputation": state.reputation,
                "legal_exposure": state.legal_exposure,
                "chapter_phase": state.chapter_phase,
                "net_worth": round(state.net_worth, 2),
                "cash": round(state.cash, 2),
                "attributes": state.attributes.model_dump(),
                "traits": state.traits,
                "leverage_gauge": state.leverage_gauge,
                "scandal_counter": state.scandal_counter,
                "effective_credit": round(self.market.get_effective_credit(state), 2),
                "history_weeks": self.market.get_history_weeks(state),
                "trend_visible": self.market.has_trend_indicator(state),
                "market_insight": self.market.get_market_insight(state),
                "steel_protection": state.attributes.STEEL >= 30,
            },
        }

        msg_json = json.dumps(message)
        dead = set()
        for ws in self.connections:
            try:
                await ws.send_text(msg_json)
            except Exception:
                dead.add(ws)
        self.connections -= dead

    async def broadcast(self, message: dict):
        msg_json = json.dumps(message)
        dead = set()
        for ws in self.connections:
            try:
                await ws.send_text(msg_json)
            except Exception:
                dead.add(ws)
        self.connections -= dead

    async def broadcast_state(self, ws: WebSocket):
        if not self.state:
            return
        state = self.state

        stocks_data = [
            {"ticker": s.ticker, "name": s.name, "sector": s.sector,
             "price": round(s.current_price, 2), "change_pct": round(s.change_pct, 2)}
            for s in state.stocks.values()
        ]
        bonds_data = [
            {"bond_id": b.bond_id, "name": b.name, "issuer": b.issuer,
             "price": round(b.current_price, 2), "yield": round(b.current_yield, 4),
             "change_pct": round(b.change_pct, 2)}
            for b in state.bonds.values()
        ]
        portfolio = {
            "cash": round(state.cash, 2),
            "net_worth": round(state.net_worth, 2),
            "loan_balance": round(state.loan_balance, 2),
            "positions": [
                {"ticker": p.ticker, "name": p.name, "asset_type": p.asset_type,
                 "quantity": p.quantity, "avg_cost": round(p.avg_cost, 2),
                 "current_price": round(p.current_price, 2),
                 "market_value": round(p.market_value, 2),
                 "unrealized_pnl": round(p.unrealized_pnl, 2),
                 "unrealized_pnl_pct": round(p.unrealized_pnl_pct, 2)}
                for p in state.positions.values()
            ],
        }

        payload = {
            "session_id": state.session_id,
            "current_date": state.current_date,
            "tick_count": state.tick_count,
            "game_speed": state.game_speed,
            "paused": state.paused,
            "player_age": state.player_age,
            "stocks": stocks_data,
            "bonds": bonds_data,
            "portfolio": portfolio,
            "macro": {
                "regime": state.macro.economic_regime,
                "sentiment": round(state.macro.market_sentiment, 3),
                "liquidity": round(state.macro.liquidity_index, 3),
            },
            "reputation": state.reputation,
            "legal_exposure": state.legal_exposure,
            "chapter_phase": state.chapter_phase,
            "net_worth": round(state.net_worth, 2),
            "cash": round(state.cash, 2),
            "event_log": state.event_log[-50:],
            "price_history": {k: v[-100:] for k, v in state.price_history.items()},
            "attributes": state.attributes.model_dump(),
            "traits": state.traits,
            "leverage_gauge": state.leverage_gauge,
            "scandal_counter": state.scandal_counter,
            "effective_credit": round(self.market.get_effective_credit(state), 2),
            "history_weeks": self.market.get_history_weeks(state),
            "trend_visible": self.market.has_trend_indicator(state),
            "market_insight": self.market.get_market_insight(state),
            "steel_protection": state.attributes.STEEL >= 30,
        }

        # Include pending narrative event if one exists
        if state.pending_narrative_event:
            ne = state.pending_narrative_event
            payload["narrative_event"] = {
                "event_id": ne.event_id,
                "title": ne.title,
                "chapter": ne.chapter,
                "location": ne.location,
                "scene_illustration": ne.scene_illustration,
                "character_portrait": ne.character_portrait,
                "narrative": ne.narrative,
                "choices": [c.model_dump() for c in ne.choices],
            }

        await ws.send_text(json.dumps({"type": "game_state", "payload": payload}))

    async def _generate_and_broadcast(self, trigger, summary: dict):
        result = await self.narrator.generate(trigger, summary)
        if result.narrative:
            await self.broadcast({
                "type": "narrative_event",
                "payload": {
                    "narrative": result.narrative,
                    "scene_illustration": result.scene_illustration,
                    "character_portrait": result.character_portrait,
                },
            })

    def stop(self):
        self._running = False

    # ── Command handlers ────────────────────────────────────────────

    async def handle_message(self, message: dict, ws: WebSocket):
        msg_type = message.get("type", "")
        payload = message.get("payload", {})

        if msg_type == "start_game":
            session_id = payload.get("session_id", "default")
            self.create_game(session_id)
            await self.broadcast_state(ws)

        elif msg_type == "pause":
            if self.state:
                self.state.paused = True
            await self.broadcast({"type": "paused", "payload": {}})

        elif msg_type == "resume":
            if self.state:
                # Don't resume if there's a pending narrative event
                if self.state.pending_narrative_event is None:
                    self.state.paused = False
            await self.broadcast({"type": "resumed", "payload": {}})

        elif msg_type == "set_speed":
            if self.state:
                speed = payload.get("speed", 1)
                self.state.game_speed = max(0, min(8, speed))
            await self.broadcast({"type": "speed_changed", "payload": {"speed": self.state.game_speed if self.state else 1}})

        elif msg_type == "place_order":
            if self.state:
                order = Order(
                    order_id=f"ord_{self.state.tick_count}_{payload.get('ticker', '')}",
                    ticker=payload.get("ticker", ""),
                    asset_type=payload.get("asset_type", "stock"),
                    side=payload.get("side", "buy"),
                    quantity=payload.get("quantity", 0),
                    order_type=payload.get("order_type", "market"),
                    limit_price=payload.get("limit_price"),
                )
                self.state.pending_orders.append(order)
                await ws.send_text(json.dumps({
                    "type": "alert",
                    "payload": {"text": f"Order queued: {order.side.upper()} {order.quantity} {order.ticker}"},
                }))

        elif msg_type == "resolve_event":
            if self.state and self.state.pending_narrative_event:
                choice_letter = payload.get("choice", "A")
                await self._resolve_narrative_event(choice_letter, ws)

        elif msg_type == "save_game":
            await self._save_game(ws)

        elif msg_type == "load_game":
            await self._load_game(payload.get("slot", 1), ws)

    async def _resolve_narrative_event(self, choice_letter: str, ws: WebSocket):
        state = self.state
        ne = state.pending_narrative_event
        if not ne:
            return

        chosen = None
        for c in ne.choices:
            if c.letter == choice_letter:
                chosen = c
                break
        if not chosen and ne.choices:
            chosen = ne.choices[0]

        outcome_text = chosen.narrative_outcome if chosen else "The moment passed."

        if chosen:
            # Apply attribute deltas
            state.attributes.apply_deltas(chosen.attribute_deltas)

            # Apply state deltas
            sd = chosen.state_deltas
            if sd:
                state.cash += sd.cash
                state.reputation = max(0, min(100, state.reputation + sd.reputation))
                state.legal_exposure = max(0, min(100, state.legal_exposure + sd.legal_exposure))
                state.leverage_gauge = max(0, min(100, state.leverage_gauge + sd.leverage_gauge))
                state.scandal_counter = max(0, min(100, state.scandal_counter + sd.scandal_counter))
                for name, rel_data in sd.relationship_changes.items():
                    if name not in state.relationships:
                        from models.game_state import RelationshipState
                        state.relationships[name] = RelationshipState(name=name, **rel_data)
                    else:
                        for k, v in rel_data.items():
                            if hasattr(state.relationships[name], k):
                                setattr(state.relationships[name], k, v)
                for h in sd.holdings_add:
                    ticker = h.get("ticker", "")
                    name = h.get("name", "")
                    value = h.get("value", 0)
                    qty = h.get("quantity", 0)
                    state.positions[f"narrative_{ticker}"] = Position(
                        ticker=ticker, name=name, asset_type="stock",
                        quantity=qty, avg_cost=value / qty if qty > 0 else 0,
                        current_price=value / qty if qty > 0 else 0, market_value=value,
                    )
                for t in sd.holdings_remove:
                    to_remove = [k for k, p in state.positions.items() if p.ticker == t]
                    for k in to_remove:
                        del state.positions[k]
                for thread in sd.active_threads_add:
                    state.event_log.append({"date": state.current_date, "text": f"New development: {thread}"})
                for thread in sd.active_threads_remove:
                    pass

            # Handle trait changes
            if chosen.trait_change:
                trait = chosen.trait_change
                from data.character import TRAIT_DEFINITIONS
                if trait not in state.traits:
                    # Remove opposite trait if present
                    opp = TRAIT_DEFINITIONS.get(trait, {}).get("opposite", "")
                    if opp and opp in state.traits:
                        state.traits.remove(opp)
                    state.traits.append(trait)

        # Mark event completed
        state.completed_narrative_events.append(ne.event_id)
        state.event_log.append({
            "date": state.current_date,
            "text": f"[{ne.title}] {outcome_text[:200]}",
        })
        ne_id = ne.next_event_id

        # Clear pending event
        state.pending_narrative_event = None
        state.pending_event_choices = []

        # Send outcome to client
        await ws.send_text(json.dumps({
            "type": "event_outcome",
            "payload": {
                "event_id": ne.event_id if hasattr(ne, 'event_id') else "",
                "narrative_outcome": outcome_text,
                "attributes": state.attributes.model_dump(),
                "traits": state.traits,
                "reputation": state.reputation,
                "legal_exposure": state.legal_exposure,
                "leverage_gauge": state.leverage_gauge,
                "scandal_counter": state.scandal_counter,
                "next_event_id": ne_id,
            },
        }))

        # Unpause if no more pending events
        if not state.pending_narrative_event:
            state.paused = False

    async def _save_game(self, ws: WebSocket):
        if not self.state:
            return
        os.makedirs("saves", exist_ok=True)
        path = f"saves/{self.state.session_id}_save.json"
        with open(path, "w") as f:
            f.write(self.state.model_dump_json(indent=2))
        await ws.send_text(json.dumps({"type": "alert", "payload": {"text": "Game saved."}}))

    async def _load_game(self, slot: int, ws: WebSocket):
        path = f"saves/default_save.json"
        if os.path.exists(path):
            with open(path) as f:
                data = f.read()
            self.state = SimGameState.model_validate_json(data)
            await self.broadcast_state(ws)
        else:
            await ws.send_text(json.dumps({"type": "error", "payload": {"message": "No save file found."}}))
