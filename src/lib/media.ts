export const MEDIA_FOLDERS = ["products", "games"] as const;
export type MediaFolder = (typeof MEDIA_FOLDERS)[number];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

/** Only paths shaped like the uploader's output are served publicly. */
export function isMediaPath(path: string) {
  return /^(products|games)\/[A-Za-z0-9-]{8,64}\.(jpg|png|webp|gif)$/.test(path);
}

export function mediaPathFor(folder: MediaFolder, id: string, mime: string) {
  const ext = EXT[mime];
  return ext ? `${folder}/${id}.${ext}` : null;
}

export function mediaUrl(path: string) {
  return `/api/public/media/${path}`;
}

/** Returns an error message in Spanish, or null when the file is acceptable. */
export function validateImage(file: { type: string; size: number }) {
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) return "La imagen tiene que ser JPG, PNG, WEBP o GIF.";
  if (file.size > MAX_IMAGE_BYTES) return "La imagen no puede pesar más de 5 MB.";
  return null;
}
