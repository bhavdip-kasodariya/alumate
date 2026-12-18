import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppFab, AppHeader, AppScreen } from '@/components/common';
import { AddIcon } from '@/components/icons';
import { CustomerList } from '../components/CustomerList';

/** Customers tab: search, open a customer, add a new one (floating button). */
export function CustomersScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  return (
    <AppScreen
      edges={['top', 'left', 'right']}
      header={<AppHeader title={t('customers.title')} />}
    >
      <CustomerList
        withFab
        onSelect={c =>
          navigation.navigate('CustomerDetail', { customerId: c.id })
        }
      />
      <AppFab
        label={t('customers.add')}
        icon={AddIcon}
        onPress={() => navigation.navigate('CustomerForm', {})}
      />
    </AppScreen>
  );
}
