import React, {
  ComponentRef,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import {
  Keyboard,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  ScrollViewProps,
  TextInput,
} from 'react-native';
import { spacing } from '@/theme/spacing';

/** Space kept between the focused field and the edge of the visible area. */
const MARGIN = spacing.xl;
/** Wait for the keyboard animation and the resized layout to settle before measuring. */
const SETTLE_MS = 120;

interface VisibleArea {
  /** Top and bottom of the scrolling area, in window coordinates. */
  top: number;
  bottom: number;
}
interface Field {
  top: number;
  bottom: number;
}

/**
 * How far to scroll (the new offset) so a field is fully visible, or null when it already is.
 * A field taller than the visible area is aligned to its top so the first line stays in view.
 */
export function scrollTargetFor(
  area: VisibleArea,
  field: Field,
  currentOffset: number,
  margin = MARGIN,
): number | null {
  const visibleHeight = area.bottom - area.top;
  const height = field.bottom - field.top;
  if (field.top - margin < area.top || height + 2 * margin > visibleHeight) {
    const target = currentOffset - (area.top - (field.top - margin));
    return Math.max(0, target) === currentOffset ? null : Math.max(0, target);
  }
  if (field.bottom + margin > area.bottom) {
    return currentOffset + (field.bottom + margin - area.bottom);
  }
  return null;
}

interface Measurable {
  measureInWindow: (
    callback: (x: number, y: number, width: number, height: number) => void,
  ) => void;
}

/** Measure the scroll area and the field, then scroll just enough to show the whole field. */
export function scrollFieldIntoView(
  scroll: Measurable & {
    scrollTo: (options: { y: number; animated: boolean }) => void;
  },
  field: Measurable,
  currentOffset: number,
): void {
  scroll.measureInWindow((_x, areaY, _w, areaHeight) => {
    field.measureInWindow((_fx, fieldY, _fw, fieldHeight) => {
      const target = scrollTargetFor(
        { top: areaY, bottom: areaY + areaHeight },
        { top: fieldY, bottom: fieldY + fieldHeight },
        currentOffset,
      );
      if (target !== null) {
        scroll.scrollTo({ y: target, animated: true });
      }
    });
  });
}

type EnsureVisible = () => void;
export const KeyboardScrollContext = createContext<EnsureVisible | null>(null);

/**
 * Called by every text field when it receives focus, so the screen scrolls the field into view.
 * Outside a keyboard-aware scroll view (a plain list, a dialog) it does nothing.
 */
export function useEnsureInputVisible(): EnsureVisible {
  return useContext(KeyboardScrollContext) ?? noop;
}
const noop: EnsureVisible = () => undefined;

/**
 * The one scroll view for every form: scrolls the focused field above the keyboard (when the
 * keyboard opens and when focus moves to another field), stays scrollable by hand while the
 * keyboard is open, and closes the keyboard when the user taps empty space or (iOS) drags down.
 * Put it inside a keyboard avoider (see AppKeyboardAvoider) so the area shrinks above the keyboard.
 */
export function KeyboardAwareScrollView({
  children,
  onScroll,
  ...rest
}: ScrollViewProps) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ensureVisible = useCallback<EnsureVisible>(() => {
    if (timer.current) {
      clearTimeout(timer.current);
    }
    timer.current = setTimeout(() => {
      const scroll = scrollRef.current;
      const input = TextInput.State.currentlyFocusedInput?.();
      if (!scroll || !input) {
        return;
      }
      scrollFieldIntoView(scroll, input, offset.current);
    }, SETTLE_MS);
  }, []);

  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', ensureVisible);
    return () => {
      subscription.remove();
      if (timer.current) {
        clearTimeout(timer.current);
      }
    };
  }, [ensureVisible]);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      offset.current = event.nativeEvent.contentOffset.y;
      onScroll?.(event);
    },
    [onScroll],
  );

  const context = useMemo(() => ensureVisible, [ensureVisible]);
  return (
    <KeyboardScrollContext.Provider value={context}>
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'none'}
        scrollEventThrottle={16}
        {...rest}
        onScroll={handleScroll}
      >
        {children}
      </ScrollView>
    </KeyboardScrollContext.Provider>
  );
}
