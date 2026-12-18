import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { AppText } from '@/components/common/AppText';
import {
  CustomerIcon,
  HomeIcon,
  IconProps,
  QuotationIcon,
  SettingsIcon,
} from '@/components/icons';
import { colors } from '@/theme/colors';
import { sizes, spacing } from '@/theme/spacing';

type TabKey = 'Home' | 'Quotations' | 'Customers' | 'Settings';

const tabs: Record<
  TabKey,
  {
    icon: (props: IconProps) => React.JSX.Element;
    labelKey:
      | 'tabs.home'
      | 'tabs.quotations'
      | 'tabs.customers'
      | 'tabs.settings';
  }
> = {
  Home: { icon: HomeIcon, labelKey: 'tabs.home' },
  Quotations: { icon: QuotationIcon, labelKey: 'tabs.quotations' },
  Customers: { icon: CustomerIcon, labelKey: 'tabs.customers' },
  Settings: { icon: SettingsIcon, labelKey: 'tabs.settings' },
};

/** Custom tab bar so labels follow the app language and use our typography. */
export function AppTabBar({ state, navigation }: BottomTabBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]}>
      {state.routes.map((route, index) => {
        const tab = tabs[route.name as TabKey];
        const focused = state.index === index;
        const Icon = tab.icon;
        const label = t(tab.labelKey);
        const color = focused ? colors.primary : colors.textMuted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            onPress={() => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            }}
            style={styles.item}
          >
            <View
              style={[styles.indicator, focused && styles.indicatorActive]}
            />
            <Icon
              size={sizes.iconMd}
              color={color}
              strokeWidth={focused ? 2.4 : 2}
            />
            <AppText
              variant="caption"
              weight={focused ? 'semibold' : 'regular'}
              style={{ color }}
              numberOfLines={1}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    minHeight: 60,
    paddingBottom: spacing.xs,
    gap: spacing.xxs,
  },
  indicator: {
    height: 3,
    width: 28,
    borderRadius: 2,
    marginBottom: spacing.xs,
    backgroundColor: colors.transparent,
  },
  indicatorActive: { backgroundColor: colors.secondary },
});
