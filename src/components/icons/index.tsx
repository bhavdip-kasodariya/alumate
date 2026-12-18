import React, { ReactNode } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '@/theme/colors';

/**
 * Single source of all UI icons (24x24 stroke icons).
 * Add an icon here once and reuse it everywhere; never inline SVG in screens.
 * Window/door TECHNICAL illustrations are separate (src/components/illustrations).
 */
export interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

function createIcon(displayName: string, shapes: ReactNode) {
  const Icon = ({
    size = 24,
    color = colors.text,
    strokeWidth = 2,
  }: IconProps) => (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {shapes}
    </Svg>
  );
  Icon.displayName = displayName;
  return Icon;
}

export const HomeIcon = createIcon(
  'HomeIcon',
  <Path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
);

export const QuotationIcon = createIcon(
  'QuotationIcon',
  <>
    <Path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <Path d="M14 3v5h5M9 13h6M9 17h6" />
  </>,
);

export const CalculatorIcon = createIcon(
  'CalculatorIcon',
  <>
    <Rect x={5} y={3} width={14} height={18} rx={2} />
    <Path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" />
  </>,
);

export const WindowIcon = createIcon(
  'WindowIcon',
  <>
    <Rect x={3} y={3} width={18} height={18} rx={1.5} />
    <Path d="M12 3v18M3 12h18" />
  </>,
);

export const DoorIcon = createIcon(
  'DoorIcon',
  <Path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M4 21h16M15 12h.01" />,
);

export const CustomerIcon = createIcon(
  'CustomerIcon',
  <>
    <Circle cx={12} cy={8} r={4} />
    <Path d="M4 21a8 8 0 0 1 16 0" />
  </>,
);

export const SettingsIcon = createIcon(
  'SettingsIcon',
  <>
    <Path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
    <Circle cx={15} cy={6} r={2} />
    <Circle cx={9} cy={12} r={2} />
    <Circle cx={17} cy={18} r={2} />
  </>,
);

export const SearchIcon = createIcon(
  'SearchIcon',
  <>
    <Circle cx={11} cy={11} r={7} />
    <Path d="M21 21l-4.35-4.35" />
  </>,
);

export const AddIcon = createIcon('AddIcon', <Path d="M12 5v14M5 12h14" />);

export const MinusIcon = createIcon('MinusIcon', <Path d="M5 12h14" />);

export const EditIcon = createIcon(
  'EditIcon',
  <Path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />,
);

export const DeleteIcon = createIcon(
  'DeleteIcon',
  <Path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" />,
);

export const DownloadIcon = createIcon(
  'DownloadIcon',
  <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />,
);

export const ShareIcon = createIcon(
  'ShareIcon',
  <>
    <Circle cx={18} cy={5} r={3} />
    <Circle cx={6} cy={12} r={3} />
    <Circle cx={18} cy={19} r={3} />
    <Path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
  </>,
);

export const BackIcon = createIcon(
  'BackIcon',
  <Path d="M19 12H5M12 19l-7-7 7-7" />,
);

export const CloseIcon = createIcon(
  'CloseIcon',
  <Path d="M18 6L6 18M6 6l12 12" />,
);

export const CheckIcon = createIcon('CheckIcon', <Path d="M20 6L9 17l-5-5" />);

export const EyeIcon = createIcon(
  'EyeIcon',
  <>
    <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <Circle cx={12} cy={12} r={3} />
  </>,
);

export const EyeOffIcon = createIcon(
  'EyeOffIcon',
  <>
    <Path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <Path d="M1 1l22 22" />
  </>,
);

export const ChevronRightIcon = createIcon(
  'ChevronRightIcon',
  <Path d="M9 18l6-6-6-6" />,
);

export const ChevronDownIcon = createIcon(
  'ChevronDownIcon',
  <Path d="M6 9l6 6 6-6" />,
);

export const ChevronUpIcon = createIcon(
  'ChevronUpIcon',
  <Path d="M18 15l-6-6-6 6" />,
);

export const WarningIcon = createIcon(
  'WarningIcon',
  <Path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01" />,
);

export const InfoIcon = createIcon(
  'InfoIcon',
  <>
    <Circle cx={12} cy={12} r={10} />
    <Path d="M12 16v-4M12 8h.01" />
  </>,
);

export const RupeeIcon = createIcon(
  'RupeeIcon',
  <Path d="M6 3h12M6 8h12M10 3a5 5 0 0 1 0 10H6l8 8" />,
);

export const GlobeIcon = createIcon(
  'GlobeIcon',
  <>
    <Circle cx={12} cy={12} r={10} />
    <Path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </>,
);

export const BusinessIcon = createIcon(
  'BusinessIcon',
  <>
    <Path d="M4 9.5L5.5 4h13L20 9.5" />
    <Path d="M4 9.5a2.75 2.75 0 0 0 5.5 0 2.75 2.75 0 0 0 5 0 2.75 2.75 0 0 0 5.5 0" />
    <Path d="M5 12.5V20h14v-7.5M10 20v-4h4v4" />
  </>,
);

export const LogoutIcon = createIcon(
  'LogoutIcon',
  <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
);

/** All icons by name, for lists/galleries and data-driven icon choices. */
export const icons = {
  HomeIcon,
  QuotationIcon,
  CalculatorIcon,
  WindowIcon,
  DoorIcon,
  CustomerIcon,
  SettingsIcon,
  SearchIcon,
  AddIcon,
  EditIcon,
  DeleteIcon,
  DownloadIcon,
  ShareIcon,
  BackIcon,
  CloseIcon,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  WarningIcon,
  InfoIcon,
  RupeeIcon,
  GlobeIcon,
  BusinessIcon,
  LogoutIcon,
} as const;

export type IconName = keyof typeof icons;
