import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  useNavigation,
  type StaticScreenProps,
} from '@react-navigation/native';
import Pdf from 'react-native-pdf';
import { useTranslation } from 'react-i18next';
import { AppButton, AppHeader, AppScreen, AppText } from '@/components/common';
import { AppErrorState, AppSkeleton } from '@/components/feedback';
import { AppRadioButton } from '@/components/forms';
import { DownloadIcon, ShareIcon } from '@/components/icons';
import {
  discardPdf,
  downloadPdf,
  generateQuotationPdf,
  sharePdf,
} from '@/core/pdf/pdfService';
import type { PdfLanguage, Quotation } from '@/core/quotation';
import { getBusinessLogo } from '@/features/settings/logo';
import { getSupabase } from '@/services/supabase/client';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { getQuotation } from '../api';

type Props = StaticScreenProps<{ quotationId: string }>;

/**
 * Preview, share and download the quotation PDF. The PDF is created on the phone from the saved
 * quotation (never stored on a server) and the temporary file is removed when this screen closes.
 */
export function PdfPreviewScreen({ route }: Props) {
  const { quotationId } = route.params;
  const { t } = useTranslation();
  const navigation = useNavigation();

  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [language, setLanguage] = useState<PdfLanguage | null>(null);
  const [file, setFile] = useState<{ path: string; name: string } | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [notice, setNotice] = useState<string | null>(null);
  const currentPath = useRef<string | null>(null);
  const run = useRef(0);

  const build = useCallback(async (q: Quotation, lang: PdfLanguage) => {
    const id = ++run.current;
    setStatus('loading');
    try {
      const { filePath, fileName } = await generateQuotationPdf(
        q,
        lang,
        await getBusinessLogo(),
      );
      if (id !== run.current) {
        discardPdf(filePath); // a newer request replaced this one
        return;
      }
      if (currentPath.current) {
        discardPdf(currentPath.current);
      }
      currentPath.current = filePath;
      setFile({ path: filePath, name: fileName });
      setStatus('ready');
    } catch (error) {
      if (__DEV__) {
        console.warn('[pdf] failed:', (error as Error)?.message ?? error);
      }
      if (id === run.current) {
        setStatus('error');
      }
    }
  }, []);

  const start = useCallback(async () => {
    setStatus('loading');
    try {
      const q = await getQuotation(getSupabase(), quotationId);
      if (!q) {
        setStatus('error');
        return;
      }
      setQuotation(q);
      setLanguage(q.pdfLanguage);
      await build(q, q.pdfLanguage);
    } catch {
      setStatus('error');
    }
  }, [quotationId, build]);

  useEffect(() => {
    start();
  }, [start]);

  // On close: ignore any PDF still being made and delete the temporary file (saved copies are
  // never touched). Refs are read at close time on purpose, so this runs only on unmount.
  useEffect(() => {
    const runRef = run;
    const pathRef = currentPath;
    return () => {
      runRef.current++;
      if (pathRef.current) {
        discardPdf(pathRef.current);
      }
    };
  }, []);

  const chooseLanguage = (lang: PdfLanguage) => {
    if (!quotation || lang === language) {
      return;
    }
    setLanguage(lang);
    setNotice(null);
    build(quotation, lang);
  };

  const onShare = async () => {
    if (file) {
      try {
        await sharePdf(file.path, file.name);
      } catch {
        setNotice(t('quotations.pdfFailed'));
      }
    }
  };
  const onDownload = async () => {
    if (!file) {
      return;
    }
    try {
      const how = await downloadPdf(file.path, file.name);
      setNotice(how === 'saved' ? t('quotations.downloaded') : null);
    } catch (error) {
      if (__DEV__) {
        console.warn('[pdf] download failed:', error);
      }
      setNotice(t('quotations.pdfFailed'));
    }
  };

  return (
    <AppScreen
      footer={
        <View style={styles.actions}>
          <AppButton
            title={t('quotations.share')}
            leftIcon={ShareIcon}
            onPress={onShare}
            disabled={status !== 'ready'}
            style={styles.action}
          />
          <AppButton
            title={t('quotations.download')}
            leftIcon={DownloadIcon}
            variant="outline"
            onPress={onDownload}
            disabled={status !== 'ready'}
            style={styles.action}
          />
        </View>
      }
      header={
        <AppHeader
          title={t('quotations.preview')}
          onBack={() => navigation.goBack()}
        />
      }
    >
      <View style={styles.langRow}>
        <AppText variant="label" color="textSecondary">
          {t('quotations.pdfLanguage')}
        </AppText>
        <AppRadioButton
          label={t('settings.languageEnglish')}
          selected={language === 'en'}
          onSelect={() => chooseLanguage('en')}
        />
        <AppRadioButton
          label={t('settings.languageGujarati')}
          selected={language === 'gu'}
          onSelect={() => chooseLanguage('gu')}
        />
      </View>
      {notice ? (
        <AppText variant="caption" color="warning" style={styles.notice}>
          {notice}
        </AppText>
      ) : null}
      {status === 'error' ? (
        <AppErrorState message={t('quotations.pdfFailed')} onRetry={start} />
      ) : status === 'loading' || !file ? (
        <View accessibilityLabel={t('quotations.pdfGenerating')}>
          <AppSkeleton height={320} />
        </View>
      ) : (
        <Pdf
          source={{ uri: `file://${file.path}` }}
          style={styles.pdf}
          trustAllCerts={false}
          onError={() => setStatus('error')}
        />
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
  langRow: { gap: spacing.xs, marginBottom: spacing.sm },
  notice: { marginBottom: spacing.sm },
  pdf: { flex: 1, backgroundColor: colors.surfaceMuted },
});
