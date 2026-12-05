import { initialListenState, listenReducer, type ListenState } from '../listenMachine';

const sms = { body: 'Vous avez : ...', receivedAt: 5 };
const listening: ListenState = { status: 'listening', endsAt: 100 };

describe('listenReducer', () => {
  it('goes idle → requesting → listening → received', () => {
    let state = listenReducer(initialListenState, { type: 'request' });
    expect(state).toEqual({ status: 'requesting' });
    state = listenReducer(state, { type: 'permission', result: 'granted', endsAt: 100 });
    expect(state).toEqual(listening);
    state = listenReducer(state, { type: 'sms', sms });
    expect(state).toEqual({ status: 'received', sms });
  });

  it('handles denied and permanently blocked permissions', () => {
    const requesting: ListenState = { status: 'requesting' };
    expect(listenReducer(requesting, { type: 'permission', result: 'denied', endsAt: 0 })).toEqual({
      status: 'denied',
      blocked: false,
    });
    expect(listenReducer(requesting, { type: 'permission', result: 'blocked', endsAt: 0 })).toEqual(
      { status: 'denied', blocked: true },
    );
  });

  it('expires when the window ends without SMS', () => {
    expect(listenReducer(listening, { type: 'tick', now: 99 })).toBe(listening);
    expect(listenReducer(listening, { type: 'tick', now: 100 })).toEqual({ status: 'expired' });
  });

  it('allows retrying after expiry or denial', () => {
    expect(listenReducer({ status: 'expired' }, { type: 'request' })).toEqual({
      status: 'requesting',
    });
    expect(listenReducer({ status: 'denied', blocked: false }, { type: 'request' })).toEqual({
      status: 'requesting',
    });
  });

  it('accepts a pending SMS on resume but only one per window', () => {
    expect(listenReducer({ status: 'expired' }, { type: 'sms', sms })).toEqual({
      status: 'received',
      sms,
    });
    const received: ListenState = { status: 'received', sms };
    expect(listenReducer(received, { type: 'sms', sms: { ...sms, receivedAt: 9 } })).toBe(received);
  });

  it('ignores out-of-order events', () => {
    expect(
      listenReducer(initialListenState, { type: 'permission', result: 'granted', endsAt: 1 }),
    ).toBe(initialListenState);
    expect(listenReducer(listening, { type: 'request' })).toBe(listening);
    expect(listenReducer(listening, { type: 'reset' })).toEqual(initialListenState);
  });
});
