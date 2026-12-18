import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  useNavigation,
  type StaticScreenProps,
} from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AppButton,
  AppCard,
  AppDivider,
  AppHeader,
  AppScreen,
  AppText,
} from '@/components/common';
import { AppEmptyState } from '@/components/feedback';
import { MaterialCostItem } from '@/components/domain';
import {
  CalculatorIcon,
  ChevronDownIcon,
  ChevronRightIcon,
} from '@/components/icons';
import { ConfigState } from '@/features/categories/components/ConfigState';
import { useCategory, useLocalizedName } from '@/features/categories/hooks';
import { NO_ITEMS, useCalculatorStore } from '@/store/calculatorStore';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { buildSummary } from '../buildSummary';
import { excelLabelKey } from '../excelLabels';
import { formatCellValue, isCalcError } from '../formatValue';

type Props = StaticScreenProps<{ categoryKey: string }>;

export function SummaryScreen({ route }: Props) {
  const { categoryKey } = route.params;
  const { t } = useTranslation();
  const navigation = useNavigation();
  const category = useCategory(categoryKey);
  const nameOf = useLocalizedName();
  const items = useCalculatorStore(
    s => s.itemsByCategory[categoryKey] ?? NO_ITEMS,
  );
  const [open, setOpen] = useState<string | null>(null);

  const summary = useMemo(
    () => (category && items.length > 0 ? buildSummary(category, items) : null),
    [category, items],
  );

  /** Excel label, translated when we have a translation for it. */
  const labelText = (label: string) => {
    const key = excelLabelKey(label);
    return key ? t(key) : label;
  };
  const notCalculated = t('summary.notCalculated');

  return (
    <AppScreen
      scroll
      header={
        <AppHeader
          title={t('summary.title')}
          subtitle={category ? nameOf(category) : undefined}
          onBack={() => navigation.goBack()}
        />
      }
    >
      <ConfigState>
        {!category || !summary ? (
          <AppEmptyState
            title={t('summary.noItemsTitle')}
            message={t('summary.noItemsMessage')}
            icon={CalculatorIcon}
            actionLabel={t('common.back')}
            onAction={() => navigation.goBack()}
          />
        ) : (
          <>
            <AppCard elevated style={styles.hero}>
              <AppText variant="caption" color="textMuted">
                {t('summary.finalAmount')}
              </AppText>
              <AppText variant="price" accessibilityLiveRegion="polite">
                {formatCellValue(summary.amount, 'currency') ?? notCalculated}
              </AppText>
              <AppDivider />
              <View style={styles.statRow}>
                <View style={styles.stat}>
                  <AppText variant="caption" color="textMuted">
                    {t('summary.billingArea')}
                  </AppText>
                  <AppText variant="value">
                    {formatCellValue(summary.billingSqft, 'sqft') ??
                      notCalculated}
                  </AppText>
                </View>
                <View style={styles.stat}>
                  <AppText variant="caption" color="textMuted">
                    {t('summary.ratePerSqFt')}
                  </AppText>
                  <AppText variant="value">
                    {formatCellValue(summary.rate, 'currency') ?? notCalculated}
                  </AppText>
                </View>
              </View>
            </AppCard>

            {summary.overflowItemIds.length > 0 ? (
              <View style={styles.warning} accessibilityRole="alert">
                <AppText variant="caption" color="danger">
                  {t('summary.overflowWarning', {
                    count: summary.overflowItemIds.length,
                  })}
                </AppText>
              </View>
            ) : null}

            <AppText variant="sectionHeading" style={styles.heading}>
              {t('summary.costBreakdown')}
            </AppText>
            <AppCard style={styles.block}>
              {summary.weight ? (
                <View style={styles.plainRow}>
                  <AppText variant="bodyStrong">
                    {labelText(summary.weight.label)}
                  </AppText>
                  <AppText variant="value">
                    {formatCellValue(summary.weight.value, 'kg') ??
                      notCalculated}
                  </AppText>
                </View>
              ) : null}
              {summary.costLines.map(line =>
                isCalcError(line.value) ? (
                  <View key={line.cell} style={styles.plainRow}>
                    <AppText variant="bodyStrong">
                      {labelText(line.label)}
                    </AppText>
                    <AppText variant="caption" color="textMuted">
                      {notCalculated}
                    </AppText>
                  </View>
                ) : (
                  <MaterialCostItem
                    key={line.cell}
                    name={labelText(line.label)}
                    amount={line.value}
                  />
                ),
              )}
            </AppCard>
            <AppText variant="caption" color="textMuted" style={styles.note}>
              {t('summary.amountsNote')}
            </AppText>

            <AppText variant="sectionHeading" style={styles.heading}>
              {t('summary.cutting')}
            </AppText>
            {summary.cutLists.map((cut, index) => {
              const expanded = open === cut.itemId;
              const item = items.find(i => i.id === cut.itemId);
              const design = category.designs.find(
                d => d.key === item?.designKey,
              );
              return (
                <AppCard key={cut.itemId} padding="sm" style={styles.cut}>
                  <AppButton
                    title={`${t('summary.item', { n: index + 1 })}${
                      design ? ' · ' + nameOf(design) : ''
                    }`}
                    variant="ghost"
                    leftIcon={expanded ? ChevronDownIcon : ChevronRightIcon}
                    onPress={() => setOpen(expanded ? null : cut.itemId)}
                    accessibilityLabel={`${t('summary.item', {
                      n: index + 1,
                    })}`}
                    fullWidth
                  />
                  {expanded
                    ? cut.entries.map(entry => (
                        <View key={entry.header} style={styles.cutRow}>
                          <AppText
                            variant="caption"
                            color="textSecondary"
                            style={styles.cutHeader}
                          >
                            {entry.header}
                          </AppText>
                          <AppText variant="value">
                            {formatCellValue(entry.value, 'number') ??
                              notCalculated}
                          </AppText>
                        </View>
                      ))
                    : null}
                </AppCard>
              );
            })}
          </>
        )}
      </ConfigState>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: { marginBottom: spacing.lg, gap: spacing.sm },
  statRow: { flexDirection: 'row', gap: spacing.lg },
  stat: { flex: 1, gap: spacing.xxs },
  heading: { marginTop: spacing.md, marginBottom: spacing.md },
  block: { gap: spacing.xs },
  plainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  note: { marginTop: spacing.sm },
  cut: { marginBottom: spacing.sm },
  cutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  cutHeader: { flex: 1 },
  warning: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
});
