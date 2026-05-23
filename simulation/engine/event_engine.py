"""Historical event scheduler. Checks dates and applies events to game state."""

from datetime import date, timedelta
from models.game_state import SimGameState
from data.historical_events import HISTORICAL_EVENTS


class EventEngine:
    """Manages the historical event timeline."""

    def __init__(self):
        self.events = HISTORICAL_EVENTS

    def check_events(self, state: SimGameState) -> list[dict]:
        """Check for events that should fire at the current date. Returns triggered events."""
        triggered = []
        try:
            current = date.fromisoformat(state.current_date)
        except (ValueError, TypeError):
            return triggered

        for event_spec in self.events:
            if event_spec["event_id"] in state.completed_events:
                continue
            if event_spec["trigger_type"] != "date":
                continue

            trigger = date.fromisoformat(event_spec["trigger_date"])
            window = timedelta(days=event_spec["trigger_window_days"])
            if trigger - window <= current <= trigger + window:
                self.apply_event(state, event_spec)
                triggered.append(event_spec["event_id"])
                state.completed_events.append(event_spec["event_id"])

        return triggered

    def apply_event(self, state: SimGameState, event_spec: dict):
        """Apply event effects to the game state."""
        event_id = event_spec["event_id"]

        if event_id not in state.active_events:
            state.active_events.append(event_id)

        shocks = event_spec.get("price_shocks", {})
        for ticker, shock_pct in shocks.items():
            if ticker in state.stocks:
                state.stocks[ticker].current_price *= (1 + shock_pct / 100)
                state.stocks[ticker].current_price = max(state.stocks[ticker].min_price, state.stocks[ticker].current_price)
                state.stocks[ticker].change_pct = shock_pct

        macro_changes = event_spec.get("macro_changes", {})
        for key, value in macro_changes.items():
            if key == "economic_regime":
                state.macro.economic_regime = value
            elif key == "liquidity_index":
                state.macro.liquidity_index = value
            elif key == "market_sentiment":
                state.macro.market_sentiment = value
            elif key == "risk_free_rate":
                state.macro.risk_free_rate = value
            elif key == "inflation":
                state.macro.inflation = value
            elif key == "gdp_growth":
                state.macro.gdp_growth = value
            elif key == "reputation":
                state.reputation = max(0, min(100, state.reputation + value))
            elif key == "legal_exposure":
                state.legal_exposure = max(0, min(100, state.legal_exposure + value))

        narrative = event_spec.get("narrative_template", "")
        intensity = event_spec.get("intensity", "medium")
        state.event_log.append({
            "date": state.current_date,
            "text": f"[{event_spec['name']}] {narrative[:200]}{'...' if len(narrative) > 200 else ''}",
            "intensity": intensity,
            "event_id": event_id,
        })

        if intensity in ("major", "cataclysmic"):
            from models.events import NarrativeTrigger
            state.pending_narrative_trigger = NarrativeTrigger(
                trigger_type="historical_event",
                event_id=event_id,
                intensity=intensity,
                context={"name": event_spec["name"], "narrative_template": narrative},
            )

    def remove_expired_events(self, state: SimGameState):
        """Remove events whose effects have been fully absorbed from active list."""
        # Events stay active for ~1 year of game time (52 ticks)
        expired = []
        for i, event_id in enumerate(state.active_events):
            # Simple heuristic: remove after enough ticks have passed
            # We track this via completed_events order
            pass
