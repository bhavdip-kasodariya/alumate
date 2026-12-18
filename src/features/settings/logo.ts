import {
  launchImageLibrary,
  type ImagePickerResponse,
} from 'react-native-image-picker';
import { useProfileStore } from '@/store/profileStore';

/** The picture is shrunk to fit inside this square (pixels) before it is stored. */
export const LOGO_MAX_PIXELS = 500;
/** Longest accepted data URI. The database allows 400000; this keeps a margin. */
export const LOGO_MAX_CHARS = 300000;

const LOGO_FORMAT = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/;

/** True for a logo string that is safe to put in the PDF and accepted by the database. */
export const isValidLogo = (value: string): boolean =>
  value.length <= LOGO_MAX_CHARS && LOGO_FORMAT.test(value);

export type PickLogoResult =
  | { status: 'picked'; logo: string }
  | { status: 'cancelled' }
  | { status: 'unsupported' | 'too_large' | 'failed' };

/** Read the picker's answer: a data URI for a small PNG/JPEG, or the reason there is none. */
export function logoFromResponse(
  response: ImagePickerResponse,
): PickLogoResult {
  if (response.didCancel) {
    return { status: 'cancelled' };
  }
  const asset = response.assets?.[0];
  if (response.errorCode || !asset?.base64) {
    return { status: 'failed' };
  }
  const type = asset.type?.toLowerCase();
  if (type !== 'image/png' && type !== 'image/jpeg') {
    return { status: 'unsupported' };
  }
  const logo = `data:${type};base64,${asset.base64}`;
  if (logo.length > LOGO_MAX_CHARS) {
    return { status: 'too_large' };
  }
  return isValidLogo(logo) ? { status: 'picked', logo } : { status: 'failed' };
}

/** Let the user pick a picture from the gallery; it is shrunk by the picker (no permission needed). */
export async function pickLogo(): Promise<PickLogoResult> {
  try {
    return logoFromResponse(
      await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        maxWidth: LOGO_MAX_PIXELS,
        maxHeight: LOGO_MAX_PIXELS,
        quality: 0.8,
        includeBase64: true,
      }),
    );
  } catch {
    return { status: 'failed' };
  }
}

/**
 * The logo to print on a PDF: the saved one from the user's profile ('' when there is none). The
 * profile is loaded first if it has not been opened yet. Never throws, so a missing profile only
 * means a PDF without a logo.
 */
export async function getBusinessLogo(): Promise<string> {
  const store = useProfileStore.getState();
  if (store.status === 'idle' || store.status === 'error') {
    await store.load();
  }
  const logo = useProfileStore.getState().profile?.logoData ?? '';
  return isValidLogo(logo) ? logo : '';
}
