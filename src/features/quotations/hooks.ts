import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { CustomerSnapshot } from '@/core/quotation';
import { useCalculatorStore } from '@/store/calculatorStore';
import { useProfileStore } from '@/store/profileStore';
import { useQuotationDraftStore } from '@/store/quotationDraftStore';
import { useSettingsStore } from '@/store/settingsStore';

/**
 * Begin a brand-new quotation: clear the working items, start a fresh draft (terms and PDF
 * language default from the user's settings, optionally with a customer) and open the categories.
 */
export function useStartQuotation() {
  const navigation = useNavigation();
  return useCallback(
    (customer?: { id: string } & CustomerSnapshot) => {
      useCalculatorStore.getState().reset();
      const draft = useQuotationDraftStore.getState();
      draft.startNew({
        terms: useProfileStore.getState().profile?.quotationTerms ?? '',
        pdfLanguage: useSettingsStore.getState().pdfLanguage,
      });
      if (customer) {
        draft.setCustomer(customer.id, {
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
          address: customer.address,
        });
      }
      navigation.navigate('Categories');
    },
    [navigation],
  );
}

/**
 * Open the quotation review with the items already entered (from the summary screen). If no
 * quotation was started explicitly, the draft takes its defaults from the user's settings.
 */
export function useOpenQuotationForm() {
  const navigation = useNavigation();
  return useCallback(() => {
    const draft = useQuotationDraftStore.getState();
    const untouched =
      !draft.id && !draft.number && draft.terms === '' && draft.notes === '';
    if (untouched) {
      draft.setTerms(useProfileStore.getState().profile?.quotationTerms ?? '');
      draft.setPdfLanguage(useSettingsStore.getState().pdfLanguage);
    }
    navigation.navigate('QuotationForm');
  }, [navigation]);
}
