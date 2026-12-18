type Keychain = typeof import('react-native-keychain') & {
  __items: Map<string, unknown>;
};
type SecureModule = typeof import('@/services/storage/secureStorage');

/** Fresh module registry per call so each "app launch" is independent. */
function launch() {
  jest.resetModules();
  const keychain = require('react-native-keychain') as Keychain;
  const secure = require('@/services/storage/secureStorage') as SecureModule;
  return { keychain, secure };
}

describe('secure storage', () => {
  it('creates a random 32-hex-char key once and reuses it', async () => {
    const { keychain, secure } = launch();
    await secure.getSecureStorage();
    await secure.getSecureStorage();
    expect(keychain.setGenericPassword).toHaveBeenCalledTimes(1);
    const call = (keychain.setGenericPassword as jest.Mock).mock.calls[0];
    expect(call[1]).toMatch(/^[0-9a-f]{32}$/);
    expect(call[2].accessible).toBe('AccessibleAfterFirstUnlockThisDeviceOnly');
  });

  it('reuses the stored key on the next launch instead of creating a new one', async () => {
    const first = launch();
    await first.secure.getSecureStorage();
    const savedKey = (first.keychain.setGenericPassword as jest.Mock).mock
      .calls[0][1];

    // Next launch: keep the keychain contents, reload everything else.
    const items = first.keychain.__items;
    jest.resetModules();
    const keychain = require('react-native-keychain') as Keychain;
    items.forEach((value, key) => keychain.__items.set(key, value));
    const secure = require('@/services/storage/secureStorage') as SecureModule;
    await secure.getSecureStorage();
    expect(keychain.setGenericPassword).not.toHaveBeenCalled();
    expect(keychain.getGenericPassword).toHaveBeenCalledWith({
      service: 'com.alumate.storage-key',
    });
    expect([...keychain.__items.values()]).toEqual([
      { username: 'mmkv', password: savedKey },
    ]);
  });

  it('supabase adapter round-trips values and removes them', async () => {
    const { secure } = launch();
    const storage = secure.supabaseAuthStorage;
    expect(await storage.getItem('session')).toBeNull();
    await storage.setItem('session', '{"a":1}');
    expect(await storage.getItem('session')).toBe('{"a":1}');
    await storage.removeItem('session');
    expect(await storage.getItem('session')).toBeNull();
  });

  it('does not cache a failed key creation (allows retry)', async () => {
    const { keychain, secure } = launch();
    (keychain.setGenericPassword as jest.Mock).mockResolvedValueOnce(false);
    await expect(secure.getSecureStorage()).rejects.toThrow('securely');
    await expect(secure.getSecureStorage()).resolves.toBeDefined();
  });
});
