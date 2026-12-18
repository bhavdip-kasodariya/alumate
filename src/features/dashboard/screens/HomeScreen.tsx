import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AppButton,
  AppCard,
  AppHeader,
  AppScreen,
  AppText,
} from '@/components/common';
import { AppEmptyState } from '@/components/feedback';
import {
  ChevronRightIcon,
  CustomerIcon,
  QuotationIcon,
  RupeeIcon,
} from '@/components/icons';
import { useStartQuotation } from '@/features/quotations/hooks';
import { listQuotations } from '@/features/quotations/api';
import { getSupabase } from '@/services/supabase/client';
import { usePagedList } from '@/hooks/usePagedList';
import { QuotationCard } from '@/components/domain';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';

/** Home: one big "New quotation" button, the last 3 quotations and two shortcuts. */
export function HomeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const startQuotation = useStartQuotation();
  const recent = usePagedList(
    offset => listQuotations(getSupabase(), { offset, limit: 3 }),
    'recent',
  );
  const { refresh } = recent;
  useFocusEffect(useCallback(() => refresh(), [refresh]));

  return (
    <AppScreen
      scroll
      edges={['top', 'left', 'right']}
      header={
        <AppHeader title={t('home.greeting')} subtitle={t('home.subtitle')} />
      }
    >
      <AppCard style={styles.hero}>
        <View style={styles.heroText}>
          <AppText variant="cardTitle" color="textOnPrimary">
            {t('quotations.new')}
          </AppText>
          <AppText variant="caption" color="textOnPrimary">
            {t('home.newQuotationHint')}
          </AppText>
        </View>
        <AppButton
          title={t('quotations.new')}
          variant="secondary"
          leftIcon={QuotationIcon}
          onPress={() => startQuotation()}
          fullWidth
        />
      </AppCard>

      <View style={styles.headingRow}>
        <AppText variant="sectionHeading" style={styles.headingText}>
          {t('home.recentQuotations')}
        </AppText>
        {recent.items.length > 0 ? (
          <AppButton
            title={t('home.viewAll')}
            variant="ghost"
            size="sm"
            onPress={() =>
              navigation.navigate('Main', { screen: 'Quotations' })
            }
          />
        ) : null}
      </View>
      {recent.items.length === 0 ? (
        <AppEmptyState
          title={t('home.noQuotations')}
          message={t('home.noQuotationsHint')}
          icon={QuotationIcon}
        />
      ) : (
        recent.items.map(q => (
          <View key={q.id} style={styles.card}>
            <QuotationCard
              number={q.number}
              customerName={q.customerName || '—'}
              date={q.updatedAt}
              total={q.total}
              status={q.status}
              statusLabel={
                q.status === 'draft'
                  ? t('quotations.statusDraft')
                  : t('quotations.statusCompleted')
              }
              onPress={() =>
                navigation.navigate('QuotationDetail', { quotationId: q.id })
              }
            />
          </View>
        ))
      )}

      <ShortcutCard
        icon={<CustomerIcon size={22} color={colors.secondary} />}
        title={t('home.customers')}
        hint={t('home.customersHint')}
        onPress={() => navigation.navigate('Main', { screen: 'Customers' })}
      />
      <ShortcutCard
        icon={<RupeeIcon size={22} color={colors.secondary} />}
        title={t('home.updateRates')}
        hint={t('home.updateRatesHint')}
        onPress={() => navigation.navigate('Rates')}
      />
    </AppScreen>
  );
}

function ShortcutCard({
  icon,
  title,
  hint,
  onPress,
}: {
  icon: React.ReactNode;
  title: string;
  hint: string;
  onPress: () => void;
}) {
  return (
    <AppCard onPress={onPress} accessibilityLabel={title} style={styles.card}>
      <View style={styles.row}>
        {icon}
        <View style={styles.rowText}>
          <AppText variant="cardTitle">{title}</AppText>
          <AppText variant="caption" color="textMuted">
            {hint}
          </AppText>
        </View>
        <ChevronRightIcon size={20} color={colors.textMuted} />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  heroText: { gap: spacing.xs },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  headingText: { flex: 1 },
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowText: { flex: 1 },
});
