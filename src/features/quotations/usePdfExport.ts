import { useCallback, useState } from 'react';
import {
  discardPdf,
  downloadPdf,
  generateQuotationPdf,
  sharePdf,
} from '@/core/pdf/pdfService';
import { getBusinessLogo } from '@/features/settings/logo';
import { getSupabase } from '@/services/supabase/client';
import { getQuotation } from './api';

export type PdfNotice = 'downloaded' | 'failed' | null;

/**
 * Share or download a saved quotation's PDF in one tap. The PDF is rebuilt on the phone from the
 * saved data (never stored anywhere), used, and the temporary file is removed again.
 */
export function usePdfExport(quotationId: string) {
  const [busy, setBusy] = useState<'share' | 'download' | null>(null);
  const [notice, setNotice] = useState<PdfNotice>(null);

  const run = useCallback(
    async (kind: 'share' | 'download') => {
      if (busy) {
        return;
      }
      setBusy(kind);
      setNotice(null);
      let path: string | null = null;
      try {
        const quotation = await getQuotation(getSupabase(), quotationId);
        if (!quotation) {
          throw new Error('quotation not found');
        }
        const file = await generateQuotationPdf(
          quotation,
          quotation.pdfLanguage,
          await getBusinessLogo(),
        );
        path = file.filePath;
        if (kind === 'share') {
          await sharePdf(file.filePath, file.fileName);
        } else {
          const how = await downloadPdf(file.filePath, file.fileName);
          setNotice(how === 'saved' ? 'downloaded' : null);
        }
      } catch (error) {
        if (__DEV__) {
          console.warn('[pdf] export failed:', error);
        }
        setNotice('failed');
      } finally {
        if (path) {
          discardPdf(path);
        }
        setBusy(null);
      }
    },
    [busy, quotationId],
  );

  return {
    busy,
    notice,
    share: useCallback(() => run('share'), [run]),
    download: useCallback(() => run('download'), [run]),
  };
}
