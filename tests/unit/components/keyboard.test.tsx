import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
} from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import {
  AppBottomSheet,
  AppModal,
  AppScreen,
  KeyboardAwareScrollView,
  KeyboardScrollContext,
  scrollFieldIntoView,
  scrollTargetFor,
} from '@/components/common';
import { AppTextInput } from '@/components/forms';
import { initI18n } from '@/i18n';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

beforeAll(() => initI18n('en'));

// A scrolling area from y=100 to y=500 (the part above the keyboard).
const area = { top: 100, bottom: 500 };

describe('scrollTargetFor', () => {
  it('does nothing when the field is already fully visible', () => {
    expect(scrollTargetFor(area, { top: 200, bottom: 248 }, 0)).toBeNull();
  });

  it('scrolls down so a field hidden by the keyboard comes into view, with a margin', () => {
    // Field bottom 548 is below the visible bottom 500: needs 48 + margin (24).
    expect(scrollTargetFor(area, { top: 500, bottom: 548 }, 100)).toBe(
      100 + (548 + 24 - 500),
    );
  });

  it('scrolls up when the field is above the visible area', () => {
    expect(scrollTargetFor(area, { top: 60, bottom: 108 }, 300)).toBe(
      300 - (100 - (60 - 24)),
    );
  });

  it('never scrolls above the start of the form', () => {
    expect(scrollTargetFor(area, { top: 90, bottom: 138 }, 10)).toBe(0);
  });

  it('shows the first line of a field taller than the visible area', () => {
    const target = scrollTargetFor(area, { top: 300, bottom: 800 }, 0);
    expect(target).toBe(0 - (100 - (300 - 24)));
  });
});

describe('scrollFieldIntoView', () => {
  const measurable = (y: number, height: number) => ({
    measureInWindow: (
      cb: (x: number, y: number, w: number, h: number) => void,
    ) => cb(0, y, 300, height),
  });

  it('scrolls the form (animated) when the focused field is under the keyboard', () => {
    const scrollTo = jest.fn();
    scrollFieldIntoView(
      { ...measurable(100, 400), scrollTo },
      measurable(520, 48),
      0,
    );
    expect(scrollTo).toHaveBeenCalledWith({
      y: 520 + 48 + 24 - 500,
      animated: true,
    });
  });

  it('does not scroll when the field is visible', () => {
    const scrollTo = jest.fn();
    scrollFieldIntoView(
      { ...measurable(100, 400), scrollTo },
      measurable(200, 48),
      0,
    );
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

const render = (element: React.ReactElement) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    r = ReactTestRenderer.create(element);
  });
  return r;
};

describe('AppScreen', () => {
  const original = Platform.OS;
  afterEach(() => {
    Platform.OS = original;
  });

  it.each(['android', 'ios'] as const)(
    'lifts the form above the keyboard on %s (padding)',
    os => {
      Platform.OS = os;
      const r = render(
        <AppScreen scroll>
          <Text>form</Text>
        </AppScreen>,
      );
      expect(r.root.findByType(KeyboardAvoidingView).props.behavior).toBe(
        'padding',
      );
    },
  );

  it('keeps the form scrollable and closes the keyboard on a tap outside a field', () => {
    Platform.OS = 'android';
    const r = render(
      <AppScreen scroll>
        <Text>form</Text>
      </AppScreen>,
    );
    const scroll = r.root.findByType(ScrollView);
    expect(scroll.props.keyboardShouldPersistTaps).toBe('handled');
    expect(scroll.props.keyboardDismissMode).toBe('none'); // stays open while scrolling by hand
  });

  it('lets iOS users drag down to close the keyboard', () => {
    Platform.OS = 'ios';
    const r = render(
      <AppScreen scroll>
        <Text>form</Text>
      </AppScreen>,
    );
    expect(r.root.findByType(ScrollView).props.keyboardDismissMode).toBe(
      'interactive',
    );
  });

  it('keeps the footer buttons inside the same keyboard-avoiding area as the form', () => {
    const r = render(
      <AppScreen scroll footer={<Text>save</Text>}>
        <Text>form</Text>
      </AppScreen>,
    );
    const avoider = r.root.findByType(KeyboardAvoidingView);
    expect(avoider.findAllByType(Text).map(n => n.props.children)).toEqual([
      'form',
      'save',
    ]);
  });
});

describe('dialogs and bottom sheets', () => {
  it('lift a dialog above the keyboard', () => {
    const r = render(
      <AppModal visible onClose={() => undefined} title="T">
        <Text>body</Text>
      </AppModal>,
    );
    expect(r.root.findByType(KeyboardAvoidingView).props.behavior).toBe(
      'padding',
    );
  });

  it('lift a bottom sheet above the keyboard and scroll its content', () => {
    const r = render(
      <AppBottomSheet visible onClose={() => undefined} title="T">
        <Text>body</Text>
      </AppBottomSheet>,
    );
    expect(r.root.findByType(KeyboardAvoidingView).props.behavior).toBe(
      'padding',
    );
    expect(r.root.findByType(ScrollView).props.keyboardShouldPersistTaps).toBe(
      'handled',
    );
  });
});

describe('AppTextInput', () => {
  it('asks the screen to scroll it into view when it gets focus', () => {
    const ensure = jest.fn();
    const onFocus = jest.fn();
    const r = render(
      <KeyboardScrollContext.Provider value={ensure}>
        <AppTextInput onFocus={onFocus} accessibilityLabel="name" />
      </KeyboardScrollContext.Provider>,
    );
    const input = r.root.findByType(TextInput);
    act(() => input.props.onFocus({}));
    expect(ensure).toHaveBeenCalledTimes(1);
    expect(onFocus).toHaveBeenCalledTimes(1); // the caller's own handler still runs
  });

  it('works outside a form too (no screen to scroll)', () => {
    const r = render(<AppTextInput accessibilityLabel="solo" />);
    const input = r.root.findByType(TextInput);
    expect(() => act(() => input.props.onFocus({}))).not.toThrow();
  });
});

describe('KeyboardAwareScrollView', () => {
  it('can be used on its own', () => {
    const r = render(
      <KeyboardAwareScrollView>
        <Text>x</Text>
      </KeyboardAwareScrollView>,
    );
    expect(r.root.findByType(ScrollView).props.keyboardShouldPersistTaps).toBe(
      'handled',
    );
  });
});
