/**
 * Prepare a photo for upload from the portal.
 *
 * The server only reads JPEG, PNG, WebP and GIF. Phones often produce HEIC
 * (iPhone) or AVIF, and photos of several MB. When the browser can decode
 * the picture we redraw it as a JPEG no wider/taller than `maxSize`, which
 * fixes both problems. Small JPEG/PNG/WebP files are sent untouched.
 */

export const SERVER_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

const MAX_UNTOUCHED_BYTES = 2 * 1024 * 1024;

export const needsConversion = (file: File): boolean =>
  !SERVER_IMAGE_TYPES.includes(file.type) || file.size > MAX_UNTOUCHED_BYTES;

/** Target size keeping the aspect ratio, never upscaling. */
export const fitWithin = (
  width: number,
  height: number,
  maxSize: number
): { width: number; height: number } => {
  const scale = Math.min(1, maxSize / Math.max(width, height));
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
};

const jpegName = (name: string) =>
  `${name.replace(/\.[^.]+$/, '') || 'foto'}.jpg`;

const loadImage = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('decode'));
    };
    img.src = url;
  });

export class UnsupportedImageError extends Error {}

export const prepareImageForUpload = async (
  file: File,
  maxSize = 2000,
  quality = 0.86
): Promise<File> => {
  if (!needsConversion(file)) return file;

  let img: HTMLImageElement;
  try {
    img = await loadImage(file);
  } catch {
    // The browser cannot read it (e.g. HEIC in Chrome). A supported type can
    // still go as-is; anything else would be rejected by the server.
    if (SERVER_IMAGE_TYPES.includes(file.type)) return file;
    throw new UnsupportedImageError(file.name);
  }

  const { width, height } = fitWithin(
    img.naturalWidth,
    img.naturalHeight,
    maxSize
  );
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;
  ctx.fillStyle = '#fff'; // transparent areas become white, not black
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise<Blob | null>(resolve =>
    canvas.toBlob(resolve, 'image/jpeg', quality)
  );
  if (!blob) return file;
  return new File([blob], jpegName(file.name), { type: 'image/jpeg' });
};

export const UNSUPPORTED_IMAGE_MESSAGE =
  'Bilden kunde inte läsas. Välj en JPG- eller PNG-bild (på iPhone: ' +
  'Inställningar › Kamera › Format › "Mest kompatibel").';

/** Turn a DRF error response into a short Swedish message. */
export const uploadErrorMessage = (e: any): string => {
  const data = e?.response?.data;
  if (data?.photo || data?.image) return UNSUPPORTED_IMAGE_MESSAGE;
  if (e?.response?.status === 413)
    return 'Bilden är för stor. Välj en mindre bild.';
  if (data && typeof data === 'object') {
    const first = Object.values(data).flat()[0];
    if (typeof first === 'string') return first;
  }
  return 'Något gick fel. Försök igen.';
};
