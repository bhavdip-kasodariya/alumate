import type { ImagePickerResponse } from 'react-native-image-picker';
import { launchImageLibrary } from 'react-native-image-picker';
import {
  LOGO_MAX_CHARS,
  LOGO_MAX_PIXELS,
  getBusinessLogo,
  isValidLogo,
  logoFromResponse,
  pickLogo,
} from '@/features/settings/logo';
import { useProfileStore } from '@/store/profileStore';

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(),
}));
jest.mock('@/services/supabase/client', () => ({
  isSupabaseConfigured: true,
  getSupabase: () => ({}),
}));

const picker = launchImageLibrary as jest.Mock;
const B64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';
const answer = (asset: object): ImagePickerResponse => ({ assets: [asset] });

describe('logoFromResponse', () => {
  it('turns a small PNG or JPEG into a data URI', () => {
    expect(
      logoFromResponse(answer({ type: 'image/png', base64: B64 })),
    ).toEqual({
      status: 'picked',
      logo: `data:image/png;base64,${B64}`,
    });
    expect(
      logoFromResponse(answer({ type: 'image/jpeg', base64: B64 })).status,
    ).toBe('picked');
  });

  it('does nothing when the user closes the picker', () => {
    expect(logoFromResponse({ didCancel: true })).toEqual({
      status: 'cancelled',
    });
  });

  it('rejects other formats, huge pictures and failures', () => {
    expect(
      logoFromResponse(answer({ type: 'image/gif', base64: B64 })).status,
    ).toBe('unsupported');
    expect(
      logoFromResponse(
        answer({ type: 'image/png', base64: 'A'.repeat(LOGO_MAX_CHARS) }),
      ).status,
    ).toBe('too_large');
    expect(logoFromResponse({ errorCode: 'others' }).status).toBe('failed');
    expect(logoFromResponse(answer({ type: 'image/png' })).status).toBe(
      'failed',
    );
  });
});

describe('isValidLogo', () => {
  it('accepts only PNG/JPEG data URIs of a safe size', () => {
    expect(isValidLogo(`data:image/png;base64,${B64}`)).toBe(true);
    expect(isValidLogo('')).toBe(false);
    expect(isValidLogo('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
    expect(isValidLogo(`data:image/png;base64,${B64}"><script>`)).toBe(false);
  });
});

describe('pickLogo', () => {
  beforeEach(() => picker.mockReset());

  it('asks the gallery for one small picture and no permission is needed', async () => {
    picker.mockResolvedValue(answer({ type: 'image/png', base64: B64 }));
    expect((await pickLogo()).status).toBe('picked');
    expect(picker).toHaveBeenCalledWith(
      expect.objectContaining({
        mediaType: 'photo',
        selectionLimit: 1,
        maxWidth: LOGO_MAX_PIXELS,
        maxHeight: LOGO_MAX_PIXELS,
        includeBase64: true,
      }),
    );
  });

  it('reports a failure instead of throwing', async () => {
    picker.mockRejectedValue(new Error('boom'));
    expect(await pickLogo()).toEqual({ status: 'failed' });
  });
});

describe('getBusinessLogo', () => {
  const profile = (logoData: string) =>
    ({ logoData, businessName: 'X' } as never);

  it('returns the saved logo', async () => {
    useProfileStore.setState({
      status: 'ready',
      profile: profile(`data:image/png;base64,${B64}`),
    });
    expect(await getBusinessLogo()).toBe(`data:image/png;base64,${B64}`);
  });

  it('returns nothing when there is no profile or the value is not valid', async () => {
    useProfileStore.setState({ status: 'ready', profile: null });
    expect(await getBusinessLogo()).toBe('');
    useProfileStore.setState({
      status: 'ready',
      profile: profile('http://x/y.png'),
    });
    expect(await getBusinessLogo()).toBe('');
  });
});
