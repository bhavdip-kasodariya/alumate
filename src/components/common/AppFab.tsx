import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { IconProps } from '@/components/icons';
import { colors } from '@/theme/colors';
import { shadows } from '@/theme/shadows';
import { radius, spacing } from '@/theme/spacing';
import { AppText } from './AppText';

/** Height of the button plus its margin: lists add this much bottom padding so the last row stays reachable. */
export const FAB_CLEARANCE = 56 + spacing.lg * 2;

export interface AppFabProps {
  label: string;
  icon: (props: IconProps) => React.JSX.Element;
  onPress: () => void;
}

/**
 * Floating action button: stays at the bottom-right of the screen while the list scrolls.
 * Place it as a child of `AppScreen`. It shows the icon and a text label so the action is clear.
 */
export function AppFab({ label, icon: Icon, onPress }: AppFabProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
    >
      <Icon size={22} color={colors.textOnPrimary} />
      <AppText
        variant="button"
        color="textOnPrimary"
        align="center"
        style={styles.label}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    maxWidth: '85%',
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.secondaryDark,
    ...shadows.lg,
  },
  pressed: { backgroundColor: '#115E59' },
  label: { flexShrink: 1 },
});
