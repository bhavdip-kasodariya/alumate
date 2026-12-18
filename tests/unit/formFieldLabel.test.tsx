import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { TextInput } from 'react-native';
import { initI18n } from '@/i18n';
import { AppFormField, AppTextInput } from '@/components/forms';

beforeAll(() => initI18n('en'));

function render(element: React.ReactElement) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(element);
  });
  return r;
}

describe('AppFormField accessibility', () => {
  it('gives the input the field label for screen readers', () => {
    const r = render(
      <AppFormField label="Phone">
        <AppTextInput value="" />
      </AppFormField>,
    );
    expect(r.root.findByType(TextInput).props.accessibilityLabel).toBe('Phone');
  });

  it('keeps an explicit accessibility label', () => {
    const r = render(
      <AppFormField label="Phone">
        <AppTextInput value="" accessibilityLabel="Mobile number" />
      </AppFormField>,
    );
    expect(r.root.findByType(TextInput).props.accessibilityLabel).toBe(
      'Mobile number',
    );
  });
});
