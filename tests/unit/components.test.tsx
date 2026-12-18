import React from 'react';
import { StyleSheet } from 'react-native';
import ReactTestRenderer, { act, ReactTestInstance } from 'react-test-renderer';
import { AppButton, AppText } from '@/components/common';
import { AppDropdown, AppCheckbox, MeasurementInput } from '@/components/forms';
import { AppEmptyState, AppErrorState } from '@/components/feedback';
import { QuotationCard } from '@/components/domain';
import { icons } from '@/components/icons';
import { initI18n } from '@/i18n';
import { useSettingsStore } from '@/store/settingsStore';

jest.mock('@/services/supabase/client', () => ({
  isSupabaseConfigured: false,
  missingConfig: [],
}));

beforeAll(() => initI18n('en'));
beforeEach(() => act(() => useSettingsStore.getState().setLanguage('en')));

function render(element: React.ReactElement) {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    renderer = ReactTestRenderer.create(element);
  });
  return renderer;
}
const byLabel = (r: ReactTestRenderer.ReactTestRenderer, label: string) =>
  r.root.findAll(
    n =>
      (n.props.accessibilityLabel === label &&
        typeof n.props.onPress === 'function') ||
      (n.props.accessibilityLabel === label &&
        n.props.accessibilityRole === 'button'),
  );
const press = (node: ReactTestInstance) => act(() => node.props.onPress?.());

describe('AppText', () => {
  it('uses Montserrat in English and Noto Sans Gujarati in Gujarati', () => {
    const r = render(<AppText>Hello</AppText>);
    expect(
      StyleSheet.flatten(r.root.findByType('Text' as never).props.style)
        .fontFamily,
    ).toBe('Montserrat-Regular');
    act(() => useSettingsStore.getState().setLanguage('gu'));
    expect(
      StyleSheet.flatten(r.root.findByType('Text' as never).props.style)
        .fontFamily,
    ).toBe('NotoSansGujarati-Regular');
  });
});

describe('AppButton', () => {
  it('calls onPress', () => {
    const onPress = jest.fn();
    const r = render(<AppButton title="Save" onPress={onPress} />);
    press(byLabel(r, 'Save')[0]!);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
  it('is not pressable and is announced as disabled when loading', () => {
    const onPress = jest.fn();
    const r = render(<AppButton title="Save" onPress={onPress} loading />);
    const node = byLabel(r, 'Save')[0]!;
    expect(node.props.accessibilityState).toMatchObject({
      disabled: true,
      busy: true,
    });
    expect(node.props.disabled).toBe(true);
  });
});

describe('MeasurementInput', () => {
  const change = (text: string) => {
    const onChangeValue = jest.fn();
    const r = render(
      <MeasurementInput
        label="Width"
        value=""
        onChangeValue={onChangeValue}
        unit="in"
      />,
    );
    const input = r.root.findByType('TextInput' as never);
    act(() => input.props.onChangeText(text));
    return onChangeValue;
  };
  it('keeps only digits and one decimal point, never rounding', () => {
    expect(change('48.25')).toHaveBeenCalledWith('48.25', 48.25);
    expect(change('4a8.2.5')).toHaveBeenCalledWith('48.25', 48.25);
    expect(change('36,5')).toHaveBeenCalledWith('36.5', 36.5);
  });
  it('reports null while the text is not a number yet', () => {
    expect(change('')).toHaveBeenCalledWith('', null);
    expect(change('.')).toHaveBeenCalledWith('.', null);
  });
  it('integer mode drops decimals', () => {
    const onChangeValue = jest.fn();
    const r = render(
      <MeasurementInput
        label="Qty"
        value=""
        onChangeValue={onChangeValue}
        integer
      />,
    );
    act(() =>
      r.root.findByType('TextInput' as never).props.onChangeText('3.7'),
    );
    expect(onChangeValue).toHaveBeenCalledWith('37', 37);
  });
});

describe('AppDropdown', () => {
  it('selects an option and closes', () => {
    const onChange = jest.fn();
    const r = render(
      <AppDropdown
        label="Track"
        value={null}
        onChange={onChange}
        options={[
          { value: '2', label: '2 track' },
          { value: '3', label: '3 track' },
        ]}
      />,
    );
    press(
      r.root.findAll(n => n.props.accessibilityLabel?.startsWith('Track:'))[0]!,
    );
    const option = r.root.findAll(
      n => n.props.accessibilityRole === 'radio' && n.props.onPress,
    )[1]!;
    press(option);
    expect(onChange).toHaveBeenCalledWith('3');
  });
});

describe('AppCheckbox', () => {
  it('toggles and exposes checked state', () => {
    const onChange = jest.fn();
    const r = render(
      <AppCheckbox label="Net" checked={false} onChange={onChange} />,
    );
    const node = r.root.findAll(
      n => n.props.accessibilityRole === 'checkbox' && n.props.onPress,
    )[0]!;
    expect(node.props.accessibilityState.checked).toBe(false);
    press(node);
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe('feedback and domain components', () => {
  it('error state shows the generic message and a working retry', () => {
    const onRetry = jest.fn();
    const r = render(<AppErrorState onRetry={onRetry} />);
    expect(JSON.stringify(r.toJSON())).toContain('Something went wrong');
    press(byLabel(r, 'Try again')[0]!);
    expect(onRetry).toHaveBeenCalled();
  });
  it('empty state renders its content', () => {
    const r = render(<AppEmptyState title="Nothing here" message="Add one" />);
    expect(JSON.stringify(r.toJSON())).toContain('Nothing here');
  });
  it('quotation card formats the amount in rupees and the date', () => {
    const r = render(
      <QuotationCard
        number="Q-1"
        customerName="Ramesh"
        date="2026-12-08T10:00:00"
        total={123456.5}
        status="draft"
        statusLabel="Draft"
        onPress={() => undefined}
      />,
    );
    const json = JSON.stringify(r.toJSON());
    expect(json).toContain('\u20B91,23,456.50');
    expect(json).toContain('08/12/2026');
  });
});

describe('icons', () => {
  it.each(Object.entries(icons))('%s renders', (_name, Icon) => {
    expect(() =>
      render(<Icon size={20} color="#000" strokeWidth={2} />),
    ).not.toThrow();
  });
});
