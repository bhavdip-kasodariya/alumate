import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppHeader, AppIconButton, AppScreen } from '@/components/common';
import { AddIcon } from '@/components/icons';
import { useQuotationDraftStore } from '@/store/quotationDraftStore';
import { CustomerList } from '../components/CustomerList';

/** Choose the customer for the quotation being prepared, then go back to it. */
export function CustomerPickerScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const setCustomer = useQuotationDraftStore(s => s.setCustomer);
  return (
    <AppScreen
      header={
        <AppHeader
          title={t('customers.choose')}
          onBack={() => navigation.goBack()}
          right={
            <AppIconButton
              icon={AddIcon}
              variant="filled"
              accessibilityLabel={t('customers.add')}
              onPress={() => navigation.navigate('CustomerForm', {})}
            />
          }
        />
      }
    >
      <CustomerList
        onSelect={c => {
          // The quotation keeps its own copy of the details (a snapshot), so later edits to the
          // customer never change a saved quotation.
          setCustomer(c.id, {
            name: c.name,
            phone: c.phone,
            email: c.email,
            address: c.address,
          });
          navigation.goBack();
        }}
      />
    </AppScreen>
  );
}
