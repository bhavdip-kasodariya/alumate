import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppCard } from '@/components/common/AppCard';
import { AppText } from '@/components/common/AppText';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';

export interface WindowDesignCardProps {
  title: string;
  subtitle?: string;
  /** The SVG preview. Supplied by the caller so this card stays presentational. */
  illustration: React.ReactNode;
  selected?: boolean;
  onPress: () => void;
}

/** Selectable design tile: illustration on top, name below. */
export function WindowDesignCard({
  title,
  subtitle,
  illustration,
  selected,
  onPress,
}: WindowDesignCardProps) {
  return (
    <AppCard
      onPress={onPress}
      selected={selected}
      padding="sm"
      style={styles.fill}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
    >
      <View style={styles.preview}>{illustration}</View>
      <AppText variant="cardTitle" style={styles.title}>
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="caption" color="textMuted">
          {subtitle}
        </AppText>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  // Grows to the height of the tallest tile in its row, so tiles with short and
  // long names stay the same size.
  fill: { flexGrow: 1 },
  preview: {
    aspectRatio: 4 / 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  title: { marginTop: spacing.xxs },
});
