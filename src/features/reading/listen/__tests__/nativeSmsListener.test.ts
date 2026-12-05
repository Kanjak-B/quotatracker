import type { SmsListenerNativeModule } from '../../../../../modules/sms-listener';
import { createNativeSmsListener } from '../nativeSmsListener';

function fakeNative() {
  const remove = jest.fn();
  const native = {
    requestPermission: jest.fn(async () => 'blocked' as const),
    startListening: jest.fn(),
    stopListening: jest.fn(),
    getPendingSms: jest.fn(() => ({ body: 'Vous avez : ...', receivedAt: 42 })),
    addListener: jest.fn(() => ({ remove })),
  };
  return {
    native,
    remove,
    listener: createNativeSmsListener(native as unknown as SmsListenerNativeModule),
  };
}

describe('createNativeSmsListener', () => {
  it('forwards calls to the native module', async () => {
    const { native, listener } = fakeNative();
    await expect(listener.requestPermission()).resolves.toBe('blocked');
    await listener.startListening(120000, 'Vous avez');
    expect(native.startListening).toHaveBeenCalledWith(120000, 'Vous avez');
    await listener.stopListening();
    expect(native.stopListening).toHaveBeenCalled();
    await expect(listener.getPendingSms()).resolves.toEqual({
      body: 'Vous avez : ...',
      receivedAt: 42,
    });
  });

  it('subscribes to onSmsReceived and unsubscribes', () => {
    const { native, remove, listener } = fakeNative();
    const callback = jest.fn();
    const unsubscribe = listener.onSmsReceived(callback);
    expect(native.addListener).toHaveBeenCalledWith('onSmsReceived', callback);
    unsubscribe();
    expect(remove).toHaveBeenCalled();
  });
});
