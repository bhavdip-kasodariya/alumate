import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronRightIcon, type IconProps } from '@/components/icons';
import { colors } from '@/theme/colors';
import { shadows } from '@/theme/shadows';
import { radius, sizes, spacing } from '@/theme/spacing';
import { AppText } from './AppText';

/** A white rounded block that holds several rows, with a thin line between them. */
export function AppListGroup({ children }: { children: React.ReactNode }) {
  const rows = React.Children.toArray(children);
  return (
    <View style={styles.group}>
      {rows.map((row, index) => (
        <View key={index}>
          {index > 0 ? <View style={styles.divider} /> : null}
          {row}
        </View>
      ))}
    </View>
  );
}

export interface AppListRowProps {
  icon: (props: IconProps) => React.JSX.Element;
  label: string;
  /** Short explanation under the label. */
  hint?: string;
  /** The current value shown on the right, for example "English". */
  value?: string;
  /** Colour of the value text. */
  valueColor?: 'textMuted' | 'warning';
  onPress: () => void;
}

/** One tappable settings row: icon, label (and hint), current value, chevron. */
export function AppListRow({
  icon: Icon,
  label,
  hint,
  value,
  valueColor = 'textMuted',
  onPress,
}: AppListRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Icon size={sizes.iconMd} color={colors.primary} />
      <View style={styles.text}>
        <AppText variant="bodyStrong">{label}</AppText>
        {hint ? (
          <AppText variant="caption" color="textMuted">
            {hint}
          </AppText>
        ) : null}
      </View>
      {value ? (
        <AppText
          variant="caption"
          color={valueColor}
          weight="semibold"
          style={styles.value}
        >
          {value}
        </AppText>
      ) : null}
      <ChevronRightIcon size={sizes.iconSm} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.sm,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: spacing.lg + sizes.iconMd + spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 60,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  pressed: { backgroundColor: colors.surfaceMuted },
  text: { flex: 1, gap: spacing.xxs },
  value: { maxWidth: '40%', textAlign: 'right' },
});
