import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { simSocket } from '../api/wsClient';
import type {
  StockSnapshot, BondSnapshot, RealEstateSnapshot,
  Position, MacroData, EventLogEntry, NarrativePayload, TickUpdatePayload,
  NarrativeEventPayload, EventOutcomePayload,
} from '../types/simulation';

interface SimState {
  connected: boolean;
  sessionId: string;
  currentDate: string;
  playerAge: number;
  tickCount: number;
  gameSpeed: number;
  paused: boolean;
  stocks: StockSnapshot[];
  bonds: BondSnapshot[];
  realEstate: RealEstateSnapshot[];
  cash: number;
  netWorth: number;
  loanBalance: number;
  positions: Position[];
  macro: MacroData;
  reputation: number;
  legalExposure: number;
  chapterPhase: string;
  eventLog: EventLogEntry[];
  priceHistory: Record<string, number[]>;
  attributes: Record<string, number>;
  traits: string[];
  leverageGauge: number;
  scandalCounter: number;
  effectiveCredit: number;
  historyWeeks: number;
  trendVisible: boolean;
  marketInsight: string;
  steelProtection: boolean;
  narrative: NarrativePayload | null;
  narrativeEvent: NarrativeEventPayload | null;
  showNarrative: boolean;
  showCharacterSheet: boolean;
  selectedTicker: string | null;
  tradeSide: 'buy' | 'sell';
  loading: boolean;
  error: string | null;
}

const initialState: SimState = {
  connected: false,
  sessionId: 'default',
  currentDate: '1850-06-15',
  playerAge: 13,
  tickCount: 0,
  gameSpeed: 1,
  paused: true,
  stocks: [],
  bonds: [],
  realEstate: [],
  cash: 100,
  netWorth: 100,
  loanBalance: 0,
  positions: [],
  macro: { regime: 'expansion', sentiment: 0, liquidity: 0.8 },
  reputation: 25,
  legalExposure: 0,
  chapterPhase: 'rise',
  eventLog: [],
  priceHistory: {},
  attributes: { ACUMEN: 35, CUNNING: 25, CHARISMA: 30, STEEL: 20, ERUDITION: 15 },
  traits: [],
  leverageGauge: 0,
  scandalCounter: 0,
  effectiveCredit: 500,
  historyWeeks: 20,
  trendVisible: false,
  marketInsight: '',
  steelProtection: false,
  narrative: null,
  narrativeEvent: null,
  showNarrative: false,
  showCharacterSheet: false,
  selectedTicker: null,
  tradeSide: 'buy',
  loading: false,
  error: null,
};

type SimAction =
  | { type: 'SET_CONNECTED'; connected: boolean }
  | { type: 'SET_GAME_STATE'; payload: any }
  | { type: 'TICK_UPDATE'; payload: TickUpdatePayload }
  | { type: 'SHOW_NARRATIVE_EVENT'; payload: NarrativeEventPayload }
  | { type: 'EVENT_OUTCOME'; payload: EventOutcomePayload }
  | { type: 'SHOW_NARRATIVE'; payload: NarrativePayload }
  | { type: 'DISMISS_NARRATIVE' }
  | { type: 'SELECT_TICKER'; ticker: string | null }
  | { type: 'SET_TRADE_SIDE'; side: 'buy' | 'sell' }
  | { type: 'TOGGLE_CHARACTER_SHEET' }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_ERROR'; error: string | null };

function simReducer(state: SimState, action: SimAction): SimState {
  switch (action.type) {
    case 'SET_CONNECTED':
      return { ...state, connected: action.connected };
    case 'SET_GAME_STATE': {
      const p = action.payload;
      const narrativeEvent = p.narrative_event || null;
      return {
        ...state,
        sessionId: p.session_id || state.sessionId,
        currentDate: p.current_date,
        playerAge: p.player_age || state.playerAge,
        tickCount: p.tick_count || 0,
        gameSpeed: p.game_speed || 1,
        paused: narrativeEvent ? true : (p.paused ?? true),
        stocks: p.stocks || [],
        bonds: p.bonds || [],
        realEstate: p.real_estate || [],
        cash: p.cash || p.portfolio?.cash || state.cash,
        netWorth: p.net_worth || p.portfolio?.net_worth || state.netWorth,
        loanBalance: p.portfolio?.loan_balance || 0,
        positions: p.portfolio?.positions || [],
        macro: p.macro || state.macro,
        reputation: p.reputation ?? state.reputation,
        legalExposure: p.legal_exposure ?? state.legalExposure,
        chapterPhase: p.chapter_phase || state.chapterPhase,
        eventLog: p.event_log || [],
        priceHistory: p.price_history || {},
        attributes: p.attributes || state.attributes,
        traits: p.traits || [],
        leverageGauge: p.leverage_gauge ?? 0,
        scandalCounter: p.scandal_counter ?? 0,
        effectiveCredit: p.effective_credit ?? state.effectiveCredit,
        historyWeeks: p.history_weeks ?? state.historyWeeks,
        trendVisible: p.trend_visible ?? state.trendVisible,
        marketInsight: p.market_insight ?? state.marketInsight,
        steelProtection: p.steel_protection ?? state.steelProtection,
        narrativeEvent,
        showNarrative: !!narrativeEvent,
        loading: false,
        error: null,
      };
    }
    case 'TICK_UPDATE': {
      const p = action.payload;
      const newEvents = p.events || [];
      const mergedLog = [...state.eventLog];
      for (const evt of newEvents) {
        if (!mergedLog.some((e) => e.date === evt.date && e.text === evt.text)) {
          mergedLog.push(evt);
        }
      }
      if (mergedLog.length > 200) mergedLog.splice(0, mergedLog.length - 200);
      return {
        ...state,
        currentDate: p.date,
        playerAge: (p as any).player_age || state.playerAge,
        tickCount: p.tick_count,
        gameSpeed: p.game_speed,
        paused: p.paused,
        stocks: p.stocks,
        bonds: p.bonds,
        realEstate: (p as any).real_estate || [],
        cash: p.cash,
        netWorth: p.net_worth,
        loanBalance: p.portfolio?.loan_balance || 0,
        positions: p.portfolio?.positions || [],
        macro: p.macro,
        reputation: p.reputation,
        legalExposure: p.legal_exposure,
        chapterPhase: p.chapter_phase,
        eventLog: mergedLog,
        attributes: (p as any).attributes || state.attributes,
        traits: (p as any).traits || state.traits,
        leverageGauge: (p as any).leverage_gauge ?? state.leverageGauge,
        scandalCounter: (p as any).scandal_counter ?? state.scandalCounter,
        effectiveCredit: (p as any).effective_credit ?? state.effectiveCredit,
        historyWeeks: (p as any).history_weeks ?? state.historyWeeks,
        trendVisible: (p as any).trend_visible ?? state.trendVisible,
        marketInsight: (p as any).market_insight ?? state.marketInsight,
        steelProtection: (p as any).steel_protection ?? state.steelProtection,
      };
    }
    case 'SHOW_NARRATIVE_EVENT':
      return { ...state, narrativeEvent: action.payload, showNarrative: true, paused: true };
    case 'EVENT_OUTCOME': {
      const p = action.payload;
      return {
        ...state,
        showNarrative: false,
        narrativeEvent: null,
        attributes: p.attributes,
        traits: p.traits,
        reputation: p.reputation,
        legalExposure: p.legal_exposure,
        leverageGauge: p.leverage_gauge,
        scandalCounter: p.scandal_counter,
        paused: false,
      };
    }
    case 'SHOW_NARRATIVE':
      return { ...state, narrative: action.payload, showNarrative: true };
    case 'DISMISS_NARRATIVE':
      return { ...state, showNarrative: false, narrative: null, narrativeEvent: null };
    case 'SELECT_TICKER':
      return { ...state, selectedTicker: action.ticker };
    case 'SET_TRADE_SIDE':
      return { ...state, tradeSide: action.side };
    case 'TOGGLE_CHARACTER_SHEET':
      return { ...state, showCharacterSheet: !state.showCharacterSheet };
    case 'SET_LOADING':
      return { ...state, loading: action.loading };
    case 'SET_ERROR':
      return { ...state, error: action.error, loading: false };
    default:
      return state;
  }
}

interface SimContextValue {
  simState: SimState;
  startSim: (sessionId?: string) => void;
  pauseSim: () => void;
  resumeSim: () => void;
  setSpeed: (speed: number) => void;
  placeOrder: (ticker: string, assetType: 'stock' | 'bond' | 'real_estate', side: 'buy' | 'sell', quantity: number) => void;
  resolveEvent: (choice: string) => void;
  selectTicker: (ticker: string | null) => void;
  setTradeSide: (side: 'buy' | 'sell') => void;
  dismissNarrative: () => void;
  toggleCharacterSheet: () => void;
  saveGame: () => void;
  loadGame: () => void;
}

const SimContext = createContext<SimContextValue | null>(null);

export function SimProvider({ children }: { children: React.ReactNode }) {
  const [simState, dispatch] = useReducer(simReducer, initialState);

  useEffect(() => {
    simSocket.connect(simState.sessionId);

    const unsubs = [
      simSocket.on('connected', () => dispatch({ type: 'SET_CONNECTED', connected: true })),
      simSocket.on('disconnected', () => dispatch({ type: 'SET_CONNECTED', connected: false })),
      simSocket.on('game_state', (payload: any) => dispatch({ type: 'SET_GAME_STATE', payload })),
      simSocket.on('tick_update', (payload: TickUpdatePayload) => dispatch({ type: 'TICK_UPDATE', payload })),
      simSocket.on('narrative_event', (payload: any) => {
        if (payload.choices && payload.choices.length > 0) {
          dispatch({ type: 'SHOW_NARRATIVE_EVENT', payload });
        } else {
          dispatch({ type: 'SHOW_NARRATIVE', payload });
        }
      }),
      simSocket.on('event_outcome', (payload: EventOutcomePayload) => dispatch({ type: 'EVENT_OUTCOME', payload })),
      simSocket.on('error', (payload: any) => dispatch({ type: 'SET_ERROR', error: payload.message })),
    ];

    return () => unsubs.forEach((u) => u());
  }, []);

  const startSim = useCallback((sessionId: string = 'default') => {
    dispatch({ type: 'SET_LOADING', loading: true });
    simSocket.send({ type: 'start_game', payload: { session_id: sessionId } });
  }, []);

  const pauseSim = useCallback(() => simSocket.send({ type: 'pause', payload: {} }), []);
  const resumeSim = useCallback(() => simSocket.send({ type: 'resume', payload: {} }), []);
  const setSpeed = useCallback((speed: number) => simSocket.send({ type: 'set_speed', payload: { speed } }), []);

  const placeOrder = useCallback((ticker: string, assetType: 'stock' | 'bond' | 'real_estate', side: 'buy' | 'sell', quantity: number) => {
    simSocket.send({ type: 'place_order', payload: { ticker, asset_type: assetType, side, quantity, order_type: 'market' } });
  }, []);

  const resolveEvent = useCallback((choice: string) => {
    simSocket.send({ type: 'resolve_event', payload: { choice } });
  }, []);

  const selectTicker = useCallback((ticker: string | null) => dispatch({ type: 'SELECT_TICKER', ticker }), []);
  const setTradeSide = useCallback((side: 'buy' | 'sell') => dispatch({ type: 'SET_TRADE_SIDE', side }), []);
  const dismissNarrative = useCallback(() => dispatch({ type: 'DISMISS_NARRATIVE' }), []);
  const toggleCharacterSheet = useCallback(() => dispatch({ type: 'TOGGLE_CHARACTER_SHEET' }), []);
  const saveGame = useCallback(() => simSocket.send({ type: 'save_game', payload: {} }), []);
  const loadGame = useCallback(() => simSocket.send({ type: 'load_game', payload: { slot: 1 } }), []);

  return (
    <SimContext.Provider value={{
      simState, startSim, pauseSim, resumeSim, setSpeed,
      placeOrder, resolveEvent, selectTicker, setTradeSide,
      dismissNarrative, toggleCharacterSheet, saveGame, loadGame,
    }}>
      {children}
    </SimContext.Provider>
  );
}

export function useSim(): SimContextValue {
  const ctx = useContext(SimContext);
  if (!ctx) throw new Error('useSim must be used within SimProvider');
  return ctx;
}
