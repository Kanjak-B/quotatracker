import type { ReceivedSms, SmsPermission } from './types';

export type ListenState =
  | { status: 'idle' }
  | { status: 'requesting' }
  | { status: 'listening'; endsAt: number }
  | { status: 'received'; sms: ReceivedSms }
  | { status: 'expired' }
  | { status: 'denied'; blocked: boolean };

export type ListenEvent =
  | { type: 'request' }
  | { type: 'permission'; result: SmsPermission; endsAt: number }
  | { type: 'sms'; sms: ReceivedSms }
  | { type: 'tick'; now: number }
  | { type: 'reset' };

export const initialListenState: ListenState = { status: 'idle' };

/**
 * idle → requesting → listening → received | expired; requesting → denied.
 * A pending SMS (captured in background) can arrive in any state except `received`.
 */
export function listenReducer(state: ListenState, event: ListenEvent): ListenState {
  switch (event.type) {
    case 'request':
      return state.status === 'requesting' || state.status === 'listening'
        ? state
        : { status: 'requesting' };
    case 'permission':
      if (state.status !== 'requesting') return state;
      if (event.result === 'granted') return { status: 'listening', endsAt: event.endsAt };
      return { status: 'denied', blocked: event.result === 'blocked' };
    case 'sms':
      return state.status === 'received' ? state : { status: 'received', sms: event.sms };
    case 'tick':
      return state.status === 'listening' && event.now >= state.endsAt
        ? { status: 'expired' }
        : state;
    case 'reset':
      return initialListenState;
  }
}
