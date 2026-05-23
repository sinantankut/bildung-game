import { useEffect, useRef, useCallback } from 'react';
import { simSocket } from '../api/wsClient';

export function useWebSocket(sessionId: string) {
  const connectedRef = useRef(false);

  useEffect(() => {
    simSocket.connect(sessionId);

    const unsubConnected = simSocket.on('connected', () => {
      connectedRef.current = true;
    });
    const unsubDisconnected = simSocket.on('disconnected', () => {
      connectedRef.current = false;
    });

    return () => {
      unsubConnected();
      unsubDisconnected();
    };
  }, [sessionId]);

  const send = useCallback((type: string, payload: any = {}) => {
    simSocket.send({ type, payload });
  }, []);

  const onMessage = useCallback((type: string, handler: (payload: any) => void) => {
    return simSocket.on(type, handler);
  }, []);

  return { send, onMessage, connected: connectedRef };
}
