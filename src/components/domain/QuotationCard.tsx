import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppCard } from '@/components/common/AppCard';
import { AppText } from '@/components/common/AppText';
import { ChevronRightIcon } from '@/components/icons';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';
import { formatCurrency, formatDate } from '@/utils/format';

export interface QuotationCardProps {
  number: string;
  customerName: string;
  /** ISO date string. */
  date: string;
  total: number;
  status: 'draft' | 'completed';
  /** Localised status label, supplied by the caller. */
  statusLabel: string;
  onPress: () => void;
}

export function QuotationCard({
  number,
  customerName,
  date,
  total,
  status,
  statusLabel,
  onPress,
}: QuotationCardProps) {
  const { t } = useTranslation();
  const badge = status === 'draft' ? styles.badgeDraft : styles.badgeDone;
  return (
    <AppCard
      onPress={onPress}
      accessibilityLabel={`${t(
        'quotations.title',
      )} ${number}, ${customerName}, ${formatCurrency(total)}, ${statusLabel}`}
    >
      <View style={styles.top}>
        <AppText variant="cardTitle" style={styles.flex} numberOfLines={1}>
          {customerName}
        </AppText>
        <View style={[styles.badge, badge]}>
          <AppText
            variant="caption"
            weight="semibold"
            color={status === 'draft' ? 'warning' : 'success'}
          >
            {statusLabel}
          </AppText>
        </View>
      </View>
      <AppText variant="caption" color="textMuted">
        {number} · {formatDate(date)}
      </AppText>
      <View style={styles.bottom}>
        <AppText variant="price" color="primary" style={styles.flex}>
          {formatCurrency(total)}
        </AppText>
        <ChevronRightIcon size={20} color={colors.textMuted} />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  bottom: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
  },
  badgeDraft: { backgroundColor: colors.warningSoft },
  badgeDone: { backgroundColor: colors.successSoft },
});
