declare module 'react-native-config' {
  export interface NativeConfig {
    SUPABASE_URL?: string;
    SUPABASE_ANON_KEY?: string;
  }
  export const Config: NativeConfig;
  export default Config;
}

/** Provided at runtime by `react-native-get-random-values` (imported in index.js). */
declare const crypto: {
  getRandomValues<T extends ArrayBufferView | null>(array: T): T;
};
