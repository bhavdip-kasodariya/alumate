import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { TextInput } from 'react-native';
import { initI18n } from '@/i18n';
import { AppTextInput } from '@/components/forms/AppTextInput';

beforeAll(async () => {
  await initI18n();
});

const mounted: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(() => act(() => mounted.splice(0).forEach(r => r.unmount())));
async function render(el: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(el);
  });
  mounted.push(r);
  return r;
}
const eye = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll(
    n => n.props.accessibilityLabel === label && n.props.onPress,
  )[0];

describe('password eye', () => {
  it('hides the text at first and shows or hides it when the eye is tapped', async () => {
    const r = await render(<AppTextInput value="secret" secureTextEntry />);
    const input = () => r.root.findByType(TextInput);
    expect(input().props.secureTextEntry).toBe(true);
    await act(async () => eye(r, 'Show password').props.onPress());
    expect(input().props.secureTextEntry).toBe(false);
    await act(async () => eye(r, 'Hide password').props.onPress());
    expect(input().props.secureTextEntry).toBe(true);
  });

  it('adds no eye to an ordinary field', async () => {
    const r = await render(<AppTextInput value="abc" />);
    expect(eye(r, 'Show password')).toBeUndefined();
    expect(r.root.findByType(TextInput).props.secureTextEntry).toBeFalsy();
  });
});
