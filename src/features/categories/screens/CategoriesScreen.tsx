import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppHeader, AppScreen } from '@/components/common';
import { AppEmptyState } from '@/components/feedback';
import { WindowDesignCard } from '@/components/domain';
import { WindowIcon } from '@/components/icons';
import { WindowIllustration } from '@/components/illustrations/WindowIllustration';
import { useConfigStore } from '@/store/configStore';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { ConfigNotices, ConfigState } from '../components/ConfigState';
import { useLocalizedName } from '../hooks';

export function CategoriesScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const categories = useConfigStore(s => s.categories);
  const nameOf = useLocalizedName();

  return (
    <AppScreen
      scroll
      header={
        <AppHeader
          title={t('categories.title')}
          subtitle={t('categories.chooseCategory')}
          onBack={() => navigation.goBack()}
        />
      }
    >
      <ConfigState>
        <ConfigNotices />
        {categories.length === 0 ? (
          <AppEmptyState
            title={t('categories.empty')}
            message={t('categories.emptyHint')}
            icon={WindowIcon}
          />
        ) : (
          <View style={styles.grid}>
            {categories.map(category => {
              const first = category.designs[0];
              return (
                <View key={category.id} style={styles.cell}>
                  <WindowDesignCard
                    title={nameOf(category)}
                    subtitle={`${t('categories.designs')}: ${
                      category.designs.length
                    }`}
                    illustration={
                      first ? (
                        <WindowIllustration
                          spec={first.illustration}
                          width={120}
                        />
                      ) : (
                        <WindowIcon size={40} color={colors.primary} />
                      )
                    }
                    onPress={() =>
                      navigation.navigate('Designs', {
                        categoryKey: category.key,
                      })
                    }
                  />
                </View>
              );
            })}
          </View>
        )}
      </ConfigState>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  cell: { width: '47.5%' },
});
