import { TurnRequest, TurnResponse } from '../types/game';

const BASE_URL = 'http://localhost:8000';

export async function sendTurn(request: TurnRequest): Promise<TurnResponse> {
  const response = await fetch(`${BASE_URL}/turn`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API error ${response.status}: ${error}`);
  }
  return response.json();
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}
