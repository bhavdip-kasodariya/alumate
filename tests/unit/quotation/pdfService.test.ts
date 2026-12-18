import { Platform } from 'react-native';
import { generatePDF } from 'react-native-html-to-pdf';
import ReactNativeBlobUtil from 'react-native-blob-util';
import Share from 'react-native-share';
import {
  discardPdf,
  downloadPdf,
  generateQuotationPdf,
  safeFileName,
  sharePdf,
} from '@/core/pdf/pdfService';
import { sampleQuotation } from '../../support/quotations';

const copyToMediaStore = ReactNativeBlobUtil.media
  .copyToMediaStore as jest.Mock;
const unlink = ReactNativeBlobUtil.fs.unlink as jest.Mock;
const open = Share.open as jest.Mock;
const setPlatform = (os: 'android' | 'ios') => {
  Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });
};

beforeEach(() => jest.clearAllMocks());
afterAll(() => setPlatform('ios'));

describe('safeFileName', () => {
  it('keeps letters, digits, dash and underscore only', () => {
    expect(safeFileName('QT-0001')).toBe('QT-0001');
    expect(safeFileName('QT/0001 ગુજ')).toBe('QT_0001____');
  });
  it('falls back for a draft with no number', () => {
    expect(safeFileName(null)).toBe('Quotation');
  });
});

describe('generateQuotationPdf', () => {
  it('renders the saved quotation to A4 and returns the temp file', async () => {
    const result = await generateQuotationPdf(sampleQuotation(), 'en');
    expect(result).toEqual({ filePath: '/tmp/test.pdf', fileName: 'QT-0001' });
    const options = (generatePDF as jest.Mock).mock.calls[0][0];
    expect(options).toMatchObject({
      fileName: 'QT-0001',
      width: 595,
      height: 842,
    });
    expect(options.html).toContain('QT-0001');
  });
});

describe('sharePdf', () => {
  it('opens the share sheet with a file URL', async () => {
    await sharePdf('/tmp/test.pdf', 'QT-0001');
    expect(open).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'file:///tmp/test.pdf',
        type: 'application/pdf',
      }),
    );
  });
});

describe('downloadPdf', () => {
  it('Android: copies into Downloads/AluMate', async () => {
    setPlatform('android');
    await expect(downloadPdf('/tmp/test.pdf', 'QT-0001')).resolves.toBe(
      'saved',
    );
    expect(copyToMediaStore).toHaveBeenCalledWith(
      {
        name: 'QT-0001.pdf',
        parentFolder: 'AluMate',
        mime: 'application/pdf',
      },
      'Download',
      '/tmp/test.pdf',
    );
    expect(open).not.toHaveBeenCalled();
  });

  it('Android: falls back to the share sheet when Downloads refuses the file', async () => {
    setPlatform('android');
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    copyToMediaStore.mockRejectedValueOnce(new Error('EACCES'));
    await expect(downloadPdf('/tmp/test.pdf', 'QT-0001')).resolves.toBe(
      'shared',
    );
    expect(open).toHaveBeenCalledWith(
      expect.objectContaining({ saveToFiles: true }),
    );
    warn.mockRestore();
  });

  it('iOS: opens the share sheet with Save to Files', async () => {
    setPlatform('ios');
    await expect(downloadPdf('/tmp/test.pdf', 'QT-0001')).resolves.toBe(
      'shared',
    );
    expect(copyToMediaStore).not.toHaveBeenCalled();
    expect(open).toHaveBeenCalledTimes(1);
  });
});

describe('discardPdf', () => {
  it('deletes the temporary file given as a path or a file URL', async () => {
    await discardPdf('file:///tmp/test.pdf');
    expect(unlink).toHaveBeenCalledWith('/tmp/test.pdf');
  });
  it('ignores a file that is already gone', async () => {
    unlink.mockRejectedValueOnce(new Error('ENOENT'));
    await expect(discardPdf('/tmp/gone.pdf')).resolves.toBeUndefined();
  });
});
