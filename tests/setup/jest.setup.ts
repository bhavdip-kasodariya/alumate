// Shared mocks for native modules that cannot run in Jest.

// crypto.getRandomValues is provided on-device by react-native-get-random-values.
Object.defineProperty(globalThis, 'crypto', {
  value: require('crypto').webcrypto,
  configurable: true,
});

jest.mock('react-native-mmkv', () => {
  const stores = new Map<string, Map<string, string>>();
  return {
    createMMKV: ({ id = 'default' }: { id?: string } = {}) => {
      if (!stores.has(id)) {
        stores.set(id, new Map());
      }
      const store = stores.get(id)!;
      return {
        set: (key: string, value: string) => {
          store.set(key, value);
        },
        getString: (key: string) => store.get(key),
        remove: (key: string) => store.delete(key),
        clearAll: () => store.clear(),
      };
    },
  };
});

jest.mock('react-native-keychain', () => {
  const items = new Map<string, { username: string; password: string }>();
  return {
    ACCESSIBLE: {
      AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY:
        'AccessibleAfterFirstUnlockThisDeviceOnly',
    },
    getGenericPassword: jest.fn(async ({ service }: { service: string }) =>
      items.has(service) ? { ...items.get(service)!, service } : false,
    ),
    setGenericPassword: jest.fn(
      async (
        username: string,
        password: string,
        { service }: { service: string },
      ) => {
        items.set(service, { username, password });
        return { service, storage: 'mock' };
      },
    ),
    __items: items,
  };
});

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {},
  Config: {},
}));

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// Native modules used for PDF files and sharing cannot run in Jest.
jest.mock('react-native-html-to-pdf', () => ({
  generatePDF: jest.fn(async () => ({
    filePath: '/tmp/test.pdf',
    numberOfPages: 1,
  })),
}));
jest.mock('react-native-blob-util', () => ({
  __esModule: true,
  default: {
    fs: {
      asset: (p: string) => `bundle-assets://${p}`,
      dirs: { MainBundleDir: '/bundle' },
      readFile: jest.fn(async () => 'AAAA'),
      unlink: jest.fn(async () => undefined),
    },
    media: { copyToMediaStore: jest.fn(async () => 'content://x') },
  },
}));
jest.mock('react-native-share', () => ({
  __esModule: true,
  default: { open: jest.fn(async () => ({ success: true })) },
}));
jest.mock('react-native-pdf', () => ({ __esModule: true, default: 'Pdf' }));
