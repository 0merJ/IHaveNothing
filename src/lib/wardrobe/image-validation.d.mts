export type ImageContentType = "image/jpeg" | "image/png" | "image/webp";

export type ImageValidationResult =
  | { valid: false; reason: "empty" | "too_large" | "unsupported_type" | "signature_mismatch" }
  | { valid: true; contentType: ImageContentType; extension: string };

export const maxImageBytes: number;
export function validateImageBytes(
  fileSize: number,
  contentType: string,
  bytes: Uint8Array,
): ImageValidationResult;
export function parseStorageQuotaBytes(
  configuredMegabytes: string | undefined,
): number;
