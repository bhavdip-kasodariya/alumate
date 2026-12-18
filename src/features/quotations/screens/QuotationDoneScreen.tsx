import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  StackActions,
  useNavigation,
  type StaticScreenProps,
} from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppButton, AppScreen, AppText } from '@/components/common';
import {
  CheckIcon,
  DownloadIcon,
  QuotationIcon,
  ShareIcon,
} from '@/components/icons';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { formatCurrency } from '@/utils/format';
import { useStartQuotation } from '../hooks';
import { usePdfExport } from '../usePdfExport';

type Props = StaticScreenProps<{
  quotationId: string;
  number: string;
  total: number;
  customerName: string;
  /** true = finished (PDF available), false = saved for later. */
  final: boolean;
}>;

/** What the user sees after saving: a clear "done" with the next obvious actions. */
export function QuotationDoneScreen({ route }: Props) {
  const { quotationId, number, total, customerName, final } = route.params;
  const { t } = useTranslation();
  const navigation = useNavigation();
  const startQuotation = useStartQuotation();
  const pdf = usePdfExport(quotationId);

  const toTop = () => navigation.dispatch(StackActions.popToTop());
  const newQuotation = () => {
    toTop();
    startQuotation();
  };

  return (
    <AppScreen scroll>
      <View style={styles.center}>
        <View style={styles.badge}>
          <CheckIcon size={40} color={colors.textOnPrimary} />
        </View>
        <AppText variant="screenTitle" style={styles.title}>
          {final ? t('done.finalTitle') : t('done.draftTitle')}
        </AppText>
        <AppText variant="body" color="textMuted" style={styles.subtitle}>
          {[number, customerName].filter(Boolean).join(' · ')}
        </AppText>
        <AppText variant="price" color="primary" style={styles.total}>
          {formatCurrency(total)}
        </AppText>
        {!final ? (
          <AppText variant="caption" color="textMuted" style={styles.hint}>
            {t('done.draftHint')}
          </AppText>
        ) : null}
      </View>

      {pdf.notice === 'failed' ? (
        <AppText color="danger" style={styles.notice}>
          {t('quotations.pdfFailed')}
        </AppText>
      ) : null}
      {pdf.notice === 'downloaded' ? (
        <AppText color="success" style={styles.notice}>
          {t('quotations.downloaded')}
        </AppText>
      ) : null}

      {final ? (
        <>
          <AppButton
            title={t('done.share')}
            leftIcon={ShareIcon}
            onPress={pdf.share}
            loading={pdf.busy === 'share'}
            disabled={pdf.busy !== null}
            fullWidth
            style={styles.button}
          />
          <AppButton
            title={t('done.download')}
            leftIcon={DownloadIcon}
            variant="outline"
            onPress={pdf.download}
            loading={pdf.busy === 'download'}
            disabled={pdf.busy !== null}
            fullWidth
            style={styles.button}
          />
          <AppButton
            title={t('done.view')}
            leftIcon={QuotationIcon}
            variant="outline"
            onPress={() => navigation.navigate('PdfPreview', { quotationId })}
            fullWidth
            style={styles.button}
          />
        </>
      ) : (
        <AppButton
          title={t('done.myQuotations')}
          onPress={() => {
            toTop();
            navigation.navigate('Main', { screen: 'Quotations' });
          }}
          fullWidth
          style={styles.button}
        />
      )}
      <AppButton
        title={t('done.newQuotation')}
        variant="ghost"
        onPress={newQuotation}
        fullWidth
        style={styles.button}
      />
      <AppButton
        title={t('done.home')}
        variant="ghost"
        onPress={toTop}
        fullWidth
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingVertical: spacing.xl },
  badge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: { textAlign: 'center' },
  subtitle: { marginTop: spacing.xs, textAlign: 'center' },
  total: { marginTop: spacing.md },
  hint: { marginTop: spacing.md, textAlign: 'center' },
  notice: { textAlign: 'center', marginBottom: spacing.md },
  button: { marginBottom: spacing.md },
});
