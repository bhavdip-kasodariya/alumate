import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { Image } from 'react-native';
import { initI18n } from '@/i18n';
import { BusinessSettingsScreen } from '@/features/settings/screens/BusinessSettingsScreen';
import * as logo from '@/features/settings/logo';
import { useProfileStore } from '@/store/profileStore';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/services/supabase/client', () => ({
  isSupabaseConfigured: true,
  getSupabase: () => ({}),
}));
jest.mock('@/features/settings/logo', () => ({
  ...jest.requireActual('@/features/settings/logo'),
  pickLogo: jest.fn(),
}));

const pick = logo.pickLogo as jest.Mock;
const PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';
const profile = {
  fullName: '',
  businessName: 'Shree',
  businessAddress: '',
  businessPhone: '',
  businessEmail: '',
  quotationPrefix: 'QT',
  quotationTerms: '',
  logoData: '',
};
const save = jest.fn();

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(<BusinessSettingsScreen />);
  });
  mounted.push(r);
  return r;
}
afterEach(() => act(() => mounted.splice(0).forEach(r => r.unmount())));
const text = (r: ReactTestRenderer.ReactTestRenderer) =>
  JSON.stringify(r.toJSON());
const press = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  act(async () => {
    r.root
      .findAll(n => n.props.accessibilityLabel === label && n.props.onPress)[0]
      .props.onPress();
  });

beforeAll(() => initI18n('en'));
beforeEach(() => {
  jest.clearAllMocks();
  save.mockResolvedValue(true);
  useProfileStore.setState({
    status: 'ready',
    profile: { ...profile },
    save,
  } as never);
});

describe('business logo', () => {
  it('offers Choose logo when there is none, and no Remove button', async () => {
    const r = await render();
    expect(text(r)).toContain('Choose logo');
    expect(text(r)).not.toContain('Remove logo');
    expect(r.root.findAllByType(Image).length).toBe(0);
  });

  it('shows the picked logo and saves it with the other details', async () => {
    pick.mockResolvedValue({ status: 'picked', logo: PNG });
    const r = await render();
    await press(r, 'Choose logo');
    expect(r.root.findAllByType(Image)[0].props.source).toEqual({ uri: PNG });
    expect(text(r)).toContain('Change logo');
    expect(text(r)).toContain('Remove logo');
    expect(text(r)).toContain('Press Save to keep this logo.');
    await press(r, 'Save');
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ businessName: 'Shree', logoData: PNG }),
    );
  });

  it('removes the logo', async () => {
    useProfileStore.setState({
      profile: { ...profile, logoData: PNG },
    } as never);
    const r = await render();
    expect(r.root.findAllByType(Image).length).toBe(1);
    await press(r, 'Remove logo');
    expect(r.root.findAllByType(Image).length).toBe(0);
    await press(r, 'Save');
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ logoData: '' }),
    );
  });

  it('says what is wrong with a picture that cannot be used', async () => {
    const r = await render();
    pick.mockResolvedValue({ status: 'unsupported' });
    await press(r, 'Choose logo');
    expect(text(r)).toContain('Please choose a PNG or JPG picture.');
    pick.mockResolvedValue({ status: 'too_large' });
    await press(r, 'Choose logo');
    expect(text(r)).toContain('This picture is too large');
    expect(r.root.findAllByType(Image).length).toBe(0);
  });

  it('keeps the current logo when the picker is closed', async () => {
    useProfileStore.setState({
      profile: { ...profile, logoData: PNG },
    } as never);
    pick.mockResolvedValue({ status: 'cancelled' });
    const r = await render();
    await press(r, 'Change logo');
    expect(r.root.findAllByType(Image)[0].props.source).toEqual({ uri: PNG });
  });
});
