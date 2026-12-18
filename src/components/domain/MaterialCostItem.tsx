import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/common/AppText';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { formatCurrency } from '@/utils/format';

export interface MaterialCostItemProps {
  name: string;
  /** Pre-formatted breakdown, e.g. "12.50 kg x ₹460.00". */
  detail?: string;
  amount: number;
}

/** One row of a cost breakdown: material, optional detail, amount. */
export function MaterialCostItem({
  name,
  detail,
  amount,
}: MaterialCostItemProps) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${name}${
        detail ? `, ${detail}` : ''
      }, ${formatCurrency(amount)}`}
    >
      <View style={styles.text}>
        <AppText variant="bodyStrong">{name}</AppText>
        {detail ? (
          <AppText variant="caption" color="textMuted">
            {detail}
          </AppText>
        ) : null}
      </View>
      <AppText variant="value">{formatCurrency(amount)}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  text: { flex: 1 },
});
