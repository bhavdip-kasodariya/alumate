import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  useNavigation,
  type StaticScreenProps,
} from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppButton, AppHeader, AppScreen } from '@/components/common';
import { AppEmptyState } from '@/components/feedback';
import { WindowDesignCard } from '@/components/domain';
import { WindowIcon } from '@/components/icons';
import { WindowIllustration } from '@/components/illustrations/WindowIllustration';
import { useCalculatorStore } from '@/store/calculatorStore';
import { spacing } from '@/theme/spacing';
import { ConfigState } from '../components/ConfigState';
import { useCategory, useLocalizedName } from '../hooks';

type Props = StaticScreenProps<{ categoryKey: string }>;

/** Design picker: one card per design of the category, with its drawing. */
export function DesignsScreen({ route }: Props) {
  const { categoryKey } = route.params;
  const { t } = useTranslation();
  const navigation = useNavigation();
  const category = useCategory(categoryKey);
  const nameOf = useLocalizedName();
  // Everything added so far, in any category: the footer opens the whole quotation.
  const itemCount = useCalculatorStore(s =>
    Object.values(s.itemsByCategory).reduce((n, list) => n + list.length, 0),
  );

  return (
    <AppScreen
      scroll
      header={
        <AppHeader
          title={category ? nameOf(category) : t('categories.designs')}
          subtitle={t('categories.chooseDesign')}
          onBack={() => navigation.goBack()}
        />
      }
      footer={
        itemCount > 0 ? (
          <AppButton
            title={`${t('yourQuotation.title')} (${itemCount})`}
            onPress={() => navigation.navigate('YourQuotation')}
            fullWidth
          />
        ) : undefined
      }
    >
      <ConfigState>
        {!category || category.designs.length === 0 ? (
          <AppEmptyState title={t('categories.noDesigns')} icon={WindowIcon} />
        ) : (
          <View style={styles.grid}>
            {category.designs.map(design => (
              <View key={design.id} style={styles.cell}>
                <WindowDesignCard
                  title={nameOf(design)}
                  illustration={
                    <WindowIllustration
                      spec={design.illustration}
                      width={150}
                    />
                  }
                  onPress={() =>
                    navigation.navigate('Measurements', {
                      categoryKey,
                      designKey: design.key,
                    })
                  }
                />
              </View>
            ))}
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
