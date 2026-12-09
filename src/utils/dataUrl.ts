import { AppError } from "./AppError";

const DATA_URL_PATTERN = /^data:([\w.+-]+\/[\w.+-]+);base64,([A-Za-z0-9+/=]+)$/;
const BASE64_BYTES_RATIO = 3 / 4;

export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PDF_MIME_TYPES = ["application/pdf"];

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
export const MAX_PDF_BYTES = 5 * 1024 * 1024;

export const assertValidDataUrl = (
  value: string,
  allowedMimeTypes: string[],
  maxBytes: number,
  label: string,
): void => {
  const match = DATA_URL_PATTERN.exec(value);

  if (!match || !allowedMimeTypes.includes(match[1])) {
    throw new AppError(
      `${label} must be a base64 data URL of type ${allowedMimeTypes.join(", ")}`,
      400,
    );
  }
  if (match[2].length * BASE64_BYTES_RATIO > maxBytes) {
    throw new AppError(
      `${label} exceeds the maximum size of ${maxBytes / (1024 * 1024)} MB`,
      400,
    );
  }
};

export const normalizeOptionalDataUrl = (
  value: string | null | undefined,
  allowedMimeTypes: string[],
  maxBytes: number,
  label: string,
): string | null | undefined => {
  if (value === undefined) {
    return undefined;
  }
  if (value === null || value === "") {
    return null;
  }
  assertValidDataUrl(value, allowedMimeTypes, maxBytes, label);
  return value;
};
