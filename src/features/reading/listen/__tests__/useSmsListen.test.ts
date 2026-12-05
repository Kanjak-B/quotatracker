import { act, renderHook } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';

import type { ReceivedSms, SmsListener, SmsPermission } from '../types';
import { useSmsListen } from '../useSmsListen';

const sms: ReceivedSms = { body: 'Vous avez : 1 MB Internet (mois) exp: ...', receivedAt: 7 };

function fakeListener(permission: SmsPermission = 'granted') {
  let emit: (sms: ReceivedSms) => void = () => {};
  let pending: ReceivedSms | null = null;
  const listener: SmsListener = {
    requestPermission: jest.fn(async () => permission),
    startListening: jest.fn(async () => {}),
    stopListening: jest.fn(async () => {}),
    getPendingSms: jest.fn(async () => {
      const value = pending;
      pending = null;
      return value;
    }),
    onSmsReceived: (callback) => {
      emit = callback;
      return () => {};
    },
  };
  return {
    listener,
    emit: (value: ReceivedSms) => emit(value),
    setPending: (value: ReceivedSms) => (pending = value),
  };
}

describe('useSmsListen', () => {
  let appStateHandler: ((state: AppStateStatus) => void) | undefined;

  beforeEach(() => {
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, handler) => {
      appStateHandler = handler;
      return { remove: jest.fn() } as unknown as ReturnType<typeof AppState.addEventListener>;
    });
  });
  afterEach(() => jest.restoreAllMocks());

  it('listens after permission and receives a foreground SMS', async () => {
    const fake = fakeListener();
    const { result } = await renderHook(() => useSmsListen(fake.listener, 'Vous avez'));

    await act(() => result.current.start());
    expect(fake.listener.startListening).toHaveBeenCalledWith(120000, 'Vous avez');
    expect(result.current.state.status).toBe('listening');
    expect(result.current.remainingMs).toBeGreaterThan(0);

    await act(async () => fake.emit(sms));
    expect(result.current.state).toEqual({ status: 'received', sms });
  });

  it('picks up an SMS captured in the background when the app resumes', async () => {
    const fake = fakeListener();
    const { result } = await renderHook(() => useSmsListen(fake.listener, 'Vous avez'));
    await act(() => result.current.start());

    fake.setPending(sms);
    await act(async () => appStateHandler?.('active'));
    expect(result.current.state).toEqual({ status: 'received', sms });
  });

  it('reports a permanently denied permission without listening', async () => {
    const fake = fakeListener('blocked');
    const { result } = await renderHook(() => useSmsListen(fake.listener, 'Vous avez'));
    await act(() => result.current.start());
    expect(fake.listener.startListening).not.toHaveBeenCalled();
    expect(result.current.state).toEqual({ status: 'denied', blocked: true });
  });

  it('stops listening on demand', async () => {
    const fake = fakeListener();
    const { result } = await renderHook(() => useSmsListen(fake.listener, 'Vous avez'));
    await act(() => result.current.start());
    await act(async () => result.current.stop());
    expect(fake.listener.stopListening).toHaveBeenCalled();
    expect(result.current.state.status).toBe('idle');
  });
});
