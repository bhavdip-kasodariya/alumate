import { Platform, ViewStyle } from 'react-native';

type Shadow = Pick<
  ViewStyle,
  | 'shadowColor'
  | 'shadowOffset'
  | 'shadowOpacity'
  | 'shadowRadius'
  | 'elevation'
>;

const make = (
  offsetY: number,
  radius: number,
  opacity: number,
  elevation: number,
): Shadow =>
  Platform.select<Shadow>({
    android: { elevation },
    default: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
  }) as Shadow;

export const shadows = {
  none: {} as Shadow,
  sm: make(1, 2, 0.06, 1),
  md: make(2, 6, 0.1, 3),
  lg: make(6, 16, 0.14, 8),
} as const;
