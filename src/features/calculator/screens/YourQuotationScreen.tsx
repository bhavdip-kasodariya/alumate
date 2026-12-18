import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { StackActions, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AppButton,
  AppCard,
  AppDivider,
  AppHeader,
  AppIconButton,
  AppScreen,
  AppText,
} from '@/components/common';
import { AppEmptyState } from '@/components/feedback';
import { AddIcon, DeleteIcon, EditIcon, WindowIcon } from '@/components/icons';
import { WindowIllustration } from '@/components/illustrations/WindowIllustration';
import { buildGroups } from '@/core/quotation';
import { ConfigState } from '@/features/categories/components/ConfigState';
import { useLocalizedName } from '@/features/categories/hooks';
import { useOpenQuotationForm } from '@/features/quotations/hooks';
import { useCalculatorStore } from '@/store/calculatorStore';
import { useConfigStore } from '@/store/configStore';
import { spacing } from '@/theme/spacing';
import { formatCurrency, formatNumber } from '@/utils/format';

/**
 * The hub of the quotation: every window and door added so far, the total, and the two things to do
 * next (add another, or continue). Cost and cutting details are one tap away, not in the way.
 */
export function YourQuotationScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const nameOf = useLocalizedName();
  const categories = useConfigStore(s => s.categories);
  const itemsByCategory = useCalculatorStore(s => s.itemsByCategory);
  const removeItem = useCalculatorStore(s => s.removeItem);
  const openQuotationForm = useOpenQuotationForm();

  const sections = categories.filter(
    c => (itemsByCategory[c.key] ?? []).length > 0,
  );
  // Amounts come from the same pricing used when the quotation is saved (one sheet = one amount).
  const built = useMemo(
    () => buildGroups(categories, itemsByCategory),
    [categories, itemsByCategory],
  );
  const amountOf = (key: string) =>
    built.ok
      ? built.groups.find(g => g.categoryKey === key)?.amount
      : undefined;

  const addAnother = () =>
    navigation.dispatch(StackActions.popTo('Categories'));

  const problem = built.ok
    ? null
    : built.reason === 'empty'
    ? null
    : built.reason === 'unavailable' || built.reason === 'unknownDesign'
    ? t('quotations.unavailable')
    : t('quotations.notCalculated');

  return (
    <AppScreen
      scroll
      header={
        <AppHeader
          title={t('yourQuotation.title')}
          onBack={() => navigation.goBack()}
        />
      }
      footer={
        sections.length > 0 ? (
          <View>
            <View style={styles.totalRow}>
              <AppText variant="bodyStrong">{t('yourQuotation.total')}</AppText>
              <AppText variant="price" accessibilityLiveRegion="polite">
                {built.ok ? formatCurrency(built.total) : '—'}
              </AppText>
            </View>
            <AppButton
              title={t('yourQuotation.next')}
              onPress={openQuotationForm}
              disabled={!built.ok}
              fullWidth
            />
          </View>
        ) : undefined
      }
    >
      <ConfigState>
        {sections.length === 0 ? (
          <AppEmptyState
            title={t('yourQuotation.emptyTitle')}
            message={t('yourQuotation.emptyMessage')}
            icon={WindowIcon}
            actionLabel={t('yourQuotation.addFirst')}
            onAction={addAnother}
          />
        ) : (
          <>
            {problem ? (
              <AppText color="danger" style={styles.problem}>
                {problem}
              </AppText>
            ) : null}
            {sections.map(category => {
              const items = itemsByCategory[category.key] ?? [];
              const amount = amountOf(category.key);
              return (
                <AppCard key={category.key} style={styles.section}>
                  <AppText variant="cardTitle">{nameOf(category)}</AppText>
                  {items.map(item => {
                    const design = category.designs.find(
                      d => d.key === item.designKey,
                    );
                    return (
                      <View key={item.id} style={styles.itemRow}>
                        {design ? (
                          <View style={styles.thumb}>
                            <WindowIllustration
                              spec={design.illustration}
                              width={64}
                            />
                          </View>
                        ) : null}
                        <View style={styles.itemText}>
                          <AppText variant="bodyStrong">
                            {design ? nameOf(design) : item.designKey}
                          </AppText>
                          <AppText variant="caption" color="textMuted">
                            {t('yourQuotation.itemLine', {
                              length: formatNumber(item.length, 2, {
                                trimZeros: true,
                              }),
                              height: formatNumber(item.height, 2, {
                                trimZeros: true,
                              }),
                              unit: t('common.inches'),
                              qty: item.qty,
                            })}
                          </AppText>
                        </View>
                        <AppIconButton
                          icon={EditIcon}
                          accessibilityLabel={t('yourQuotation.edit')}
                          onPress={() =>
                            navigation.navigate('Measurements', {
                              categoryKey: category.key,
                              designKey: item.designKey,
                              itemId: item.id,
                            })
                          }
                        />
                        <AppIconButton
                          icon={DeleteIcon}
                          accessibilityLabel={t('calculator.removeItem')}
                          onPress={() => removeItem(category.key, item.id)}
                        />
                      </View>
                    );
                  })}
                  <AppDivider />
                  <View style={styles.subtotal}>
                    <AppText variant="caption" color="textMuted">
                      {t('yourQuotation.categoryTotal', {
                        name: nameOf(category),
                      })}
                    </AppText>
                    <AppText variant="value">
                      {amount === undefined ? '—' : formatCurrency(amount)}
                    </AppText>
                  </View>
                  <AppButton
                    title={t('yourQuotation.details')}
                    variant="ghost"
                    onPress={() =>
                      navigation.navigate('Summary', {
                        categoryKey: category.key,
                      })
                    }
                    fullWidth
                  />
                </AppCard>
              );
            })}
            <AppButton
              title={t('yourQuotation.addAnother')}
              variant="outline"
              leftIcon={AddIcon}
              onPress={addAnother}
              fullWidth
            />
          </>
        )}
      </ConfigState>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  problem: { marginBottom: spacing.md },
  section: { marginBottom: spacing.lg },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  thumb: { width: 64 },
  itemText: { flex: 1 },
  subtotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
});
