import { Platform } from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import type { PdfFonts } from './quotationHtml';

/**
 * The PDF is rendered by the phone's web engine. Fonts are embedded in the HTML as base64 so
 * Gujarati letters (which need proper shaping) and Montserrat look the same on every phone,
 * whether or not the phone has these fonts installed.
 *
 * The files are the ones already bundled in the native projects (src/assets/fonts).
 */
const FILES = {
  latin: { regular: 'Montserrat-Regular.ttf', bold: 'Montserrat-Bold.ttf' },
  gujarati: {
    regular: 'NotoSansGujarati-Regular.ttf',
    bold: 'NotoSansGujarati-Bold.ttf',
  },
} as const;

const cache = new Map<string, string>();

async function readBase64(file: string): Promise<string> {
  const hit = cache.get(file);
  if (hit) {
    return hit;
  }
  const { fs } = ReactNativeBlobUtil;
  const path =
    Platform.OS === 'android'
      ? fs.asset(`fonts/${file}`)
      : `${fs.dirs.MainBundleDir}/${file}`;
  const data = await fs.readFile(path, 'base64');
  cache.set(file, data);
  return data;
}

const face = (family: string, weight: number, base64: string) =>
  `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/ttf;base64,${base64}) format('truetype');}`;

/** CSS for the embedded fonts. Falls back to system fonts (empty CSS) if reading fails. */
export async function loadPdfFonts(): Promise<PdfFonts> {
  try {
    const [lr, lb, gr, gb] = await Promise.all([
      readBase64(FILES.latin.regular),
      readBase64(FILES.latin.bold),
      readBase64(FILES.gujarati.regular),
      readBase64(FILES.gujarati.bold),
    ]);
    return {
      css: [
        face('AluLatin', 400, lr),
        face('AluLatin', 700, lb),
        face('AluGujarati', 400, gr),
        face('AluGujarati', 700, gb),
      ].join('\n'),
    };
  } catch {
    return { css: '' };
  }
}
