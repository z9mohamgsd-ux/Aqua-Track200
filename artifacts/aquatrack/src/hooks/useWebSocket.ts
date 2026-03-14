import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function useWebSocket(userId?: string) {
  const initialized = useRef(false);

  const getSocket = useCallback(() => {
    if (!socket) {
      socket = io('/', { transports: ['websocket', 'polling'] });
    }
    return socket;
  }, []);

  useEffect(() => {
    if (!userId || initialized.current) return;
    initialized.current = true;

    const s = getSocket();
    s.emit('join-user-room', userId);

    return () => {
      initialized.current = false;
    };
  }, [userId, getSocket]);

  const on = useCallback((event: string, handler: (...args: unknown[]) => void) => {
    const s = getSocket();
    s.on(event, handler);
    return () => { s.off(event, handler); };
  }, [getSocket]);

  const emit = useCallback((event: string, data?: unknown) => {
    const s = getSocket();
    s.emit(event, data);
  }, [getSocket]);

  return { on, emit };
}
