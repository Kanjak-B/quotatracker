import { useCallback, useEffect, useReducer, useState } from 'react';
import { AppState } from 'react-native';

import { SMS_LISTEN_DURATION_MS } from '../../../config';
import { initialListenState, listenReducer } from './listenMachine';
import type { SmsListener } from './types';

const TICK_MS = 1000;

/** Drives the listening window: permission, countdown, foreground events, pending SMS. */
export function useSmsListen(listener: SmsListener, prefix: string) {
  const [state, dispatch] = useReducer(listenReducer, initialListenState);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => listener.onSmsReceived((sms) => dispatch({ type: 'sms', sms })), [listener]);

  // SMS captured while the app was in the background (or killed).
  useEffect(() => {
    const checkPending = () =>
      listener.getPendingSms().then((sms) => sms && dispatch({ type: 'sms', sms }));
    checkPending();
    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') checkPending();
    });
    return () => subscription.remove();
  }, [listener]);

  useEffect(() => {
    if (state.status !== 'listening') return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      dispatch({ type: 'tick', now: t });
    }, TICK_MS);
    return () => clearInterval(id);
  }, [state.status]);

  const start = useCallback(async () => {
    dispatch({ type: 'request' });
    const result = await listener.requestPermission();
    const startedAt = Date.now();
    if (result === 'granted') await listener.startListening(SMS_LISTEN_DURATION_MS, prefix);
    setNow(startedAt);
    dispatch({ type: 'permission', result, endsAt: startedAt + SMS_LISTEN_DURATION_MS });
  }, [listener, prefix]);

  const stop = useCallback(() => {
    void listener.stopListening();
    dispatch({ type: 'reset' });
  }, [listener]);

  const reset = useCallback(() => dispatch({ type: 'reset' }), []);

  const remainingMs = state.status === 'listening' ? Math.max(0, state.endsAt - now) : 0;
  return { state, remainingMs, start, stop, reset };
}
