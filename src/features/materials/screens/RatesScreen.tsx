import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppCard, AppHeader, AppScreen, AppText } from '@/components/common';
import { AppEmptyState } from '@/components/feedback';
import { ChevronRightIcon, RupeeIcon } from '@/components/icons';
import {
  ConfigNotices,
  ConfigState,
} from '@/features/categories/components/ConfigState';
import { useLocalizedName } from '@/features/categories/hooks';
import { useConfigStore } from '@/store/configStore';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';

/** Rates (opened from Settings or the Home shortcut): pick a category, then edit its rates. */
export function RatesScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const categories = useConfigStore(s => s.categories);
  const nameOf = useLocalizedName();

  return (
    <AppScreen
      scroll
      header={
        <AppHeader
          title={t('rates.title')}
          subtitle={t('rates.chooseCategory')}
          onBack={navigation.goBack}
        />
      }
    >
      <ConfigState>
        <ConfigNotices />
        {categories.length === 0 ? (
          <AppEmptyState title={t('categories.empty')} icon={RupeeIcon} />
        ) : (
          categories.map(category => (
            <AppCard
              key={category.id}
              onPress={() =>
                navigation.navigate('CategoryRates', {
                  categoryKey: category.key,
                })
              }
              accessibilityLabel={nameOf(category)}
              style={styles.card}
            >
              <View style={styles.row}>
                <View style={styles.text}>
                  <AppText variant="cardTitle">{nameOf(category)}</AppText>
                  <AppText variant="caption" color="textMuted">
                    {t('rates.rateCount', {
                      count: category.rule.parameters.length,
                    })}
                  </AppText>
                </View>
                <ChevronRightIcon size={20} color={colors.textMuted} />
              </View>
            </AppCard>
          ))
        )}
      </ConfigState>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md, borderRadius: radius.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1 },
});
