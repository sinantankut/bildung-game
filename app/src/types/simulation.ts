/** Simulation-specific TypeScript types — mirrors backend simulation models. */

export interface StockSnapshot {
  ticker: string;
  name: string;
  sector: string;
  price: number;
  change_pct: number;
}

export interface BondSnapshot {
  bond_id: string;
  name: string;
  issuer: string;
  price: number;
  yield: number;
  change_pct: number;
}

export interface RealEstateSnapshot {
  neighborhood_id: string;
  name: string;
  price_per_sqft: number;
  change_pct: number;
}

export interface Position {
  ticker: string;
  name: string;
  asset_type: 'stock' | 'bond' | 'real_estate';
  quantity: number;
  avg_cost: number;
  current_price: number;
  market_value: number;
  unrealized_pnl: number;
  unrealized_pnl_pct: number;
}

export interface PortfolioData {
  cash: number;
  net_worth: number;
  loan_balance: number;
  positions: Position[];
}

export interface MacroData {
  regime: string;
  sentiment: number;
  liquidity: number;
}

export interface EventLogEntry {
  date: string;
  text: string;
  intensity?: string;
  event_id?: string;
}

export interface TickUpdatePayload {
  date: string;
  tick_count: number;
  game_speed: number;
  paused: boolean;
  player_age?: number;
  stocks: StockSnapshot[];
  bonds: BondSnapshot[];
  real_estate: RealEstateSnapshot[];
  portfolio: PortfolioData;
  macro: MacroData;
  events: EventLogEntry[];
  reputation: number;
  legal_exposure: number;
  chapter_phase: string;
  net_worth: number;
  cash: number;
  attributes?: Record<string, number>;
  traits?: string[];
  leverage_gauge?: number;
  scandal_counter?: number;
  effective_credit?: number;
  history_weeks?: number;
  trend_visible?: boolean;
  market_insight?: string;
  steel_protection?: boolean;
}

export interface GameStatePayload {
  session_id: string;
  current_date: string;
  tick_count: number;
  game_speed: number;
  paused: boolean;
  player_age: number;
  stocks: StockSnapshot[];
  bonds: BondSnapshot[];
  real_estate: RealEstateSnapshot[];
  portfolio: PortfolioData;
  macro: MacroData;
  reputation: number;
  legal_exposure: number;
  chapter_phase: string;
  net_worth: number;
  cash: number;
  event_log: EventLogEntry[];
  price_history: Record<string, number[]>;
  attributes: Record<string, number>;
  traits: string[];
  leverage_gauge: number;
  scandal_counter: number;
  narrative_event?: NarrativeEventPayload;
}

export interface NarrativeEventChoice {
  letter: string;
  text: string;
  hint?: string;
  narrative_outcome: string;
  attribute_deltas: Record<string, number>;
  trait_change?: string | null;
  trait_remove?: string | null;
}

export interface NarrativeEventPayload {
  event_id: string;
  title: string;
  chapter: string;
  location: string;
  scene_illustration?: string;
  character_portrait?: string;
  narrative: string;
  choices: NarrativeEventChoice[];
}

export interface EventOutcomePayload {
  event_id: string;
  narrative_outcome: string;
  attributes: Record<string, number>;
  traits: string[];
  reputation: number;
  legal_exposure: number;
  leverage_gauge: number;
  scandal_counter: number;
  next_event_id: string;
}

export interface NarrativePayload {
  narrative: string;
  scene_illustration?: string;
  character_portrait?: string;
  choices?: { letter: string; text: string; hint?: string }[];
}

export interface AlertPayload {
  text: string;
  severity?: 'info' | 'warning' | 'error';
}

export type ServerMessage =
  | { type: 'game_state'; payload: GameStatePayload }
  | { type: 'tick_update'; payload: TickUpdatePayload }
  | { type: 'narrative_event'; payload: NarrativePayload }
  | { type: 'event_outcome'; payload: EventOutcomePayload }
  | { type: 'alert'; payload: AlertPayload }
  | { type: 'error'; payload: { message: string } }
  | { type: 'paused'; payload: Record<string, never> }
  | { type: 'resumed'; payload: Record<string, never> }
  | { type: 'speed_changed'; payload: { speed: number } };

export type ClientMessage =
  | { type: 'start_game'; payload: { session_id: string } }
  | { type: 'resume'; payload: Record<string, never> }
  | { type: 'pause'; payload: Record<string, never> }
  | { type: 'set_speed'; payload: { speed: number } }
  | { type: 'place_order'; payload: OrderPayload }
  | { type: 'resolve_event'; payload: { choice: string } }
  | { type: 'save_game'; payload: Record<string, never> }
  | { type: 'load_game'; payload: { slot: number } };

export interface OrderPayload {
  ticker: string;
  asset_type: 'stock' | 'bond' | 'real_estate';
  side: 'buy' | 'sell';
  quantity: number;
  order_type?: 'market' | 'limit';
  limit_price?: number | null;
}
