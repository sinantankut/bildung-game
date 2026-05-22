export interface Relationship {
  affection: number;
  trust: number;
  status: string;
  current_goal: string;
}

export interface Holding {
  name: string;
  value: number;
  change_pct: number;
}

export interface Choice {
  letter: string;
  text: string;
  hint?: string;
}

export interface GameState {
  scene: string;
  chapter_phase: string;
  date: string;
  wealth: number;
  cash: number;
  reputation: number;
  legal_exposure: number;
  relationships: Record<string, Relationship>;
  active_threads: string[];
  pending_events: string[];
  holdings: Holding[];
  scene_count: number;
}

export interface TurnRequest {
  session_id: string;
  state: GameState;
  choice: string;
}

export interface TurnResponse {
  narrative: string;
  choices: Choice[];
  state: GameState;
  scene_illustration?: string;
  character_portrait?: string;
  is_game_over: boolean;
  ending_type?: string;
}
