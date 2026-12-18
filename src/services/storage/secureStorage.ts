import * as Keychain from 'react-native-keychain';
import { createMMKV, type MMKV } from 'react-native-mmkv';

/**
 * Encrypted MMKV for sensitive data (the Supabase auth session).
 *
 * The AES key is random, generated once on first use and stored in the
 * iOS Keychain / Android Keystore. It never leaves secure storage and is
 * never part of the JS bundle.
 */
const KEY_SERVICE = 'com.alumate.storage-key';

function randomKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

async function loadOrCreateKey(): Promise<string> {
  const existing = await Keychain.getGenericPassword({ service: KEY_SERVICE });
  if (existing) {
    return existing.password;
  }
  const key = randomKey();
  const saved = await Keychain.setGenericPassword('mmkv', key, {
    service: KEY_SERVICE,
    accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
  if (!saved) {
    throw new Error('Could not store the storage encryption key securely.');
  }
  return key;
}

let instance: Promise<MMKV> | null = null;

export function getSecureStorage(): Promise<MMKV> {
  if (!instance) {
    instance = loadOrCreateKey()
      .then(key =>
        createMMKV({
          id: 'alumate.secure',
          encryptionKey: key,
          encryptionType: 'AES-256',
        }),
      )
      .catch(error => {
        instance = null; // allow a retry on the next call
        throw error;
      });
  }
  return instance;
}

/** Storage adapter in the shape supabase-js expects for `auth.storage`. */
export const supabaseAuthStorage = {
  getItem: async (key: string): Promise<string | null> =>
    (await getSecureStorage()).getString(key) ?? null,
  setItem: async (key: string, value: string): Promise<void> => {
    (await getSecureStorage()).set(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    (await getSecureStorage()).remove(key);
  },
};
