import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { GameState, TurnRequest, TurnResponse } from '../types/game';
import { sendTurn } from '../api/client';

const initialState: GameState = {
  scene: 'The Waterman & Co. Office',
  chapter_phase: 'rise',
  date: 'October 1853',
  wealth: 25000,
  cash: 5000,
  reputation: 50,
  legal_exposure: 0,
  relationships: {},
  active_threads: ['clerking_at_waterman'],
  pending_events: [],
  holdings: [],
  scene_count: 0,
};

type GameAction =
  | { type: 'SET_STATE'; state: GameState }
  | { type: 'SET_NARRATIVE'; narrative: string; choices: TurnResponse['choices']; sceneIllustration?: string; characterPortrait?: string }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_ERROR'; error: string };

interface GameUIState {
  state: GameState;
  narrative: string;
  choices: TurnResponse['choices'];
  sceneIllustration: string | null;
  characterPortrait: string | null;
  loading: boolean;
  error: string | null;
}

const initialUIState: GameUIState = {
  state: initialState,
  narrative: '',
  choices: [],
  sceneIllustration: null,
  characterPortrait: null,
  loading: false,
  error: null,
};

function reducer(uiState: GameUIState, action: GameAction): GameUIState {
  switch (action.type) {
    case 'SET_STATE':
      return { ...uiState, state: action.state };
    case 'SET_NARRATIVE':
      return {
        ...uiState,
        narrative: action.narrative,
        choices: action.choices,
        sceneIllustration: action.sceneIllustration ?? null,
        characterPortrait: action.characterPortrait ?? null,
        loading: false,
      };
    case 'SET_LOADING':
      return { ...uiState, loading: action.loading, error: null };
    case 'SET_ERROR':
      return { ...uiState, error: action.error, loading: false };
    default:
      return uiState;
  }
}

interface GameContextValue {
  uiState: GameUIState;
  startGame: () => Promise<void>;
  chooseOption: (choice: string) => Promise<void>;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [uiState, dispatch] = useReducer(reducer, initialUIState);

  const startGame = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', loading: true });
    try {
      const request: TurnRequest = {
        session_id: `session_${Date.now()}`,
        state: initialState,
        choice: 'START',
      };
      const response = await sendTurn(request);
      dispatch({ type: 'SET_STATE', state: response.state });
      dispatch({
        type: 'SET_NARRATIVE',
        narrative: response.narrative,
        choices: response.choices,
        sceneIllustration: response.scene_illustration,
        characterPortrait: response.character_portrait,
      });
    } catch (err: any) {
      dispatch({ type: 'SET_ERROR', error: err.message || 'Failed to start game' });
    }
  }, []);

  const chooseOption = useCallback(async (choice: string) => {
    dispatch({ type: 'SET_LOADING', loading: true });
    try {
      const request: TurnRequest = {
        session_id: `session_${Date.now()}`,
        state: uiState.state,
        choice,
      };
      const response = await sendTurn(request);
      dispatch({ type: 'SET_STATE', state: response.state });
      dispatch({
        type: 'SET_NARRATIVE',
        narrative: response.narrative,
        choices: response.choices,
        sceneIllustration: response.scene_illustration,
        characterPortrait: response.character_portrait,
      });
    } catch (err: any) {
      dispatch({ type: 'SET_ERROR', error: err.message || 'Failed to process turn' });
    }
  }, [uiState.state]);

  return (
    <GameContext.Provider value={{ uiState, startGame, chooseOption }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
