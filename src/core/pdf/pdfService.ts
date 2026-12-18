import { Platform } from 'react-native';
import { generatePDF } from 'react-native-html-to-pdf';
import ReactNativeBlobUtil from 'react-native-blob-util';
import Share from 'react-native-share';
import i18n from '@/i18n';
import type { PdfLanguage, Quotation } from '@/core/quotation';
import { loadPdfFonts } from './fonts';
import {
  buildQuotationHtml,
  type PdfLabelKey,
  type PdfTranslate,
} from './quotationHtml';

const A4 = { width: 595, height: 842 } as const;

const translator = (lang: PdfLanguage): PdfTranslate => {
  const t = i18n.getFixedT(lang);
  return (key: PdfLabelKey) => t(`pdf.${key}`);
};

/** File name safe on both platforms, e.g. "QT-0001" or "Quotation". */
export const safeFileName = (number: string | null): string =>
  (number ?? 'Quotation').replace(/[^A-Za-z0-9_-]/g, '_');

/**
 * Create the PDF on the device from the saved quotation. The file is temporary: it is written to
 * the app's temporary folder and removed with {@link discardPdf}. PDFs are never uploaded.
 */
export async function generateQuotationPdf(
  quotation: Quotation,
  language: PdfLanguage,
  logo = '',
): Promise<{ filePath: string; fileName: string }> {
  const fonts = await loadPdfFonts();
  const html = buildQuotationHtml(
    quotation,
    language,
    translator(language),
    fonts,
    logo,
  );
  const fileName = safeFileName(quotation.number);
  const result = await generatePDF({
    html,
    fileName,
    ...A4,
    padding: 0,
    bgColor: '#FFFFFF',
    shouldPrintBackgrounds: true,
  });
  return { filePath: result.filePath, fileName };
}

const fileUrl = (path: string) =>
  path.startsWith('file://') ? path : `file://${path}`;

/** Open the system share sheet for the PDF (WhatsApp, e-mail, Save to Files, ...). */
export async function sharePdf(filePath: string, fileName: string) {
  await Share.open({
    url: fileUrl(filePath),
    type: 'application/pdf',
    filename: fileName,
    failOnCancel: false,
  });
}

/**
 * "Download": on Android the PDF is copied to the public Downloads folder. iOS has no shared
 * downloads folder, so the share sheet opens with "Save to Files".
 */
export async function downloadPdf(
  filePath: string,
  fileName: string,
): Promise<'saved' | 'shared'> {
  if (Platform.OS === 'android') {
    try {
      await ReactNativeBlobUtil.media.copyToMediaStore(
        {
          name: `${fileName}.pdf`,
          parentFolder: 'AluMate',
          mime: 'application/pdf',
        },
        'Download',
        filePath,
      );
      return 'saved';
    } catch (error) {
      // Some devices refuse the public Downloads folder: let the user save it from the share sheet.
      if (__DEV__) {
        console.warn('[pdf] download to Downloads failed:', error);
      }
    }
  }
  await Share.open({
    url: fileUrl(filePath),
    type: 'application/pdf',
    filename: fileName,
    saveToFiles: true,
    failOnCancel: false,
  });
  return 'shared';
}

/** Delete the temporary PDF. A copy the user saved to Downloads or Files is never touched. */
export async function discardPdf(filePath: string): Promise<void> {
  try {
    await ReactNativeBlobUtil.fs.unlink(filePath.replace(/^file:\/\//, ''));
  } catch {
    // Already gone: nothing to clean up.
  }
}
