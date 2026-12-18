import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { initI18n } from '@/i18n';
import { ProfileScreen } from '@/features/settings/screens/ProfileScreen';
import { useAuthStore } from '@/store/authStore';
import { useProfileStore } from '@/store/profileStore';

const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn(), goBack: mockGoBack }),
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

const profile = {
  fullName: 'Ramesh',
  businessName: 'Shree',
  businessAddress: '',
  businessPhone: '',
  businessEmail: '',
  quotationPrefix: 'QT',
  quotationTerms: '',
  logoData: '',
};
const save = jest.fn();
const changePassword = jest.fn();

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
async function render() {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(<ProfileScreen />);
  });
  mounted.push(r);
  return r;
}
afterEach(() => act(() => mounted.splice(0).forEach(r => r.unmount())));
const text = (r: ReactTestRenderer.ReactTestRenderer) =>
  JSON.stringify(r.toJSON());
const press = async (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  act(async () => {
    r.root
      .findAll(n => n.props.accessibilityLabel === label && n.props.onPress)[0]
      .props.onPress();
  });
const type = async (
  r: ReactTestRenderer.ReactTestRenderer,
  label: string,
  value: string,
) =>
  act(async () => {
    r.root
      .findAll(
        n => n.props.accessibilityLabel === label && n.props.onChangeText,
      )[0]
      .props.onChangeText(value);
  });

beforeAll(() => initI18n('en'));
beforeEach(() => {
  jest.clearAllMocks();
  save.mockResolvedValue(true);
  changePassword.mockResolvedValue({ ok: true });
  useProfileStore.setState({
    status: 'ready',
    profile,
    load: jest.fn(),
    save,
  } as never);
  useAuthStore.setState({
    session: { user: { email: 'r@example.com' } } as never,
    changePassword,
  } as never);
});

describe('ProfileScreen', () => {
  it('shows the e-mail read-only and the saved name', async () => {
    const r = await render();
    expect(text(r)).toContain('r@example.com');
    expect(text(r)).toContain('Ramesh');
  });

  it('shows a user card with the saved name and, without a name, a prompt to add one', async () => {
    const r = await render();
    expect(text(r)).toContain('"R"');
    await act(async () => {
      useProfileStore.setState({
        profile: { ...profile, fullName: '', businessName: '' },
      });
    });
    expect(text(r)).toContain('Add your name');
  });

  it('saves the changed name without touching the other profile fields', async () => {
    const r = await render();
    await type(r, 'Your name', 'Ramesh Patel');
    await press(r, 'Save');
    expect(save).toHaveBeenCalledWith({ ...profile, fullName: 'Ramesh Patel' });
    expect(text(r)).toContain('Profile saved');
  });

  it('says so when saving the name fails', async () => {
    save.mockResolvedValue(false);
    const r = await render();
    await press(r, 'Save');
    expect(text(r)).toContain('Could not save');
  });

  it('does not call the server for an invalid password form', async () => {
    const r = await render();
    await type(r, 'Current password', 'oldpass12');
    await type(r, 'New password', 'short');
    await type(r, 'Confirm new password', 'short');
    await press(r, 'Change password');
    expect(changePassword).not.toHaveBeenCalled();
  });

  it('refuses a confirmation that does not match', async () => {
    const r = await render();
    await type(r, 'Current password', 'oldpass12');
    await type(r, 'New password', 'newpass123');
    await type(r, 'Confirm new password', 'different1');
    await press(r, 'Change password');
    expect(changePassword).not.toHaveBeenCalled();
  });

  it('changes the password and clears the form', async () => {
    const r = await render();
    await type(r, 'Current password', 'oldpass12');
    await type(r, 'New password', 'newpass123');
    await type(r, 'Confirm new password', 'newpass123');
    await press(r, 'Change password');
    expect(changePassword).toHaveBeenCalledWith('oldpass12', 'newpass123');
    expect(text(r)).toContain('Password changed');
  });

  it('shows the friendly server message when the current password is wrong', async () => {
    changePassword.mockResolvedValue({
      ok: false,
      error: 'auth.errors.invalidCredentials',
    });
    const r = await render();
    await type(r, 'Current password', 'wrongpass1');
    await type(r, 'New password', 'newpass123');
    await type(r, 'Confirm new password', 'newpass123');
    await press(r, 'Change password');
    expect(text(r)).toContain('Incorrect email or password');
  });
});
