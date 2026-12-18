import React, { useEffect, useState } from 'react';
import {
  useNavigation,
  type StaticScreenProps,
} from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppButton, AppHeader, AppScreen } from '@/components/common';
import { AppErrorState, AppSkeleton } from '@/components/feedback';
import { AppFormField, AppTextInput } from '@/components/forms';
import { FormMessage } from '@/features/auth/components/FormMessage';
import { getSupabase } from '@/services/supabase/client';
import { getCustomer, saveCustomer } from '../api';

type Props = StaticScreenProps<{ customerId?: string }>;

interface Form {
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
}
const EMPTY: Form = { name: '', phone: '', email: '', address: '', notes: '' };

/** Add or edit a customer. */
export function CustomerFormScreen({ route }: Props) {
  const { customerId } = route.params;
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [form, setForm] = useState<Form>(EMPTY);
  const [loading, setLoading] = useState(Boolean(customerId));
  const [loadFailed, setLoadFailed] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = React.useCallback(async () => {
    if (!customerId) {
      return;
    }
    setLoading(true);
    setLoadFailed(false);
    try {
      const c = await getCustomer(getSupabase(), customerId);
      if (c) {
        setForm({
          name: c.name,
          phone: c.phone,
          email: c.email,
          address: c.address,
          notes: c.notes,
        });
      } else {
        setLoadFailed(true);
      }
    } catch {
      setLoadFailed(true);
    }
    setLoading(false);
  }, [customerId]);
  useEffect(() => {
    load();
  }, [load]);

  const set = (field: keyof Form) => (text: string) => {
    setForm(prev => ({ ...prev, [field]: text }));
    setFailed(false);
    if (field === 'name') {
      setNameError(false);
    }
  };

  const onSave = async () => {
    if (!form.name.trim()) {
      setNameError(true);
      return;
    }
    setBusy(true);
    setFailed(false);
    try {
      await saveCustomer(getSupabase(), { ...form, id: customerId });
      navigation.goBack();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  const header = (
    <AppHeader
      title={customerId ? t('customers.edit') : t('customers.new')}
      onBack={() => navigation.goBack()}
    />
  );
  if (loadFailed) {
    return (
      <AppScreen header={header}>
        <AppErrorState message={t('customers.loadFailed')} onRetry={load} />
      </AppScreen>
    );
  }
  if (loading) {
    return (
      <AppScreen header={header}>
        <AppSkeleton height={56} />
      </AppScreen>
    );
  }

  return (
    <AppScreen
      scroll
      header={header}
      footer={
        <AppButton
          title={t('common.save')}
          onPress={onSave}
          loading={busy}
          fullWidth
        />
      }
    >
      {failed ? (
        <FormMessage kind="error">{t('customers.saveFailed')}</FormMessage>
      ) : null}
      <AppFormField
        label={t('customers.name')}
        required
        error={nameError ? t('validation.required') : undefined}
      >
        <AppTextInput
          value={form.name}
          onChangeText={set('name')}
          autoCapitalize="words"
          hasError={nameError}
        />
      </AppFormField>
      <AppFormField label={t('customers.phone')}>
        <AppTextInput
          value={form.phone}
          onChangeText={set('phone')}
          keyboardType="phone-pad"
        />
      </AppFormField>
      <AppFormField label={t('customers.email')}>
        <AppTextInput
          value={form.email}
          onChangeText={set('email')}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </AppFormField>
      <AppFormField label={t('customers.address')}>
        <AppTextInput
          value={form.address}
          onChangeText={set('address')}
          multiline
        />
      </AppFormField>
      <AppFormField label={t('customers.notes')}>
        <AppTextInput
          value={form.notes}
          onChangeText={set('notes')}
          multiline
        />
      </AppFormField>
    </AppScreen>
  );
}
