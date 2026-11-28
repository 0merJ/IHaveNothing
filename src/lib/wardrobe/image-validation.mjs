export const maxImageBytes = 10 * 1024 * 1024;

const imageTypes = {
  "image/jpeg": { extension: "jpg", signature: "jpeg" },
  "image/png": { extension: "png", signature: "png" },
  "image/webp": { extension: "webp", signature: "webp" },
};

function hasBytes(bytes, expected, offset = 0) {
  return expected.every((value, index) => bytes[offset + index] === value);
}

export function validateImageBytes(fileSize, contentType, bytes) {
  if (!Number.isSafeInteger(fileSize) || fileSize <= 0) {
    return { valid: false, reason: "empty" };
  }
  if (fileSize > maxImageBytes) {
    return { valid: false, reason: "too_large" };
  }

  if (!Object.hasOwn(imageTypes, contentType)) {
    return { valid: false, reason: "unsupported_type" };
  }
  const imageType = imageTypes[contentType];

  const signatureMatches =
    imageType.signature === "jpeg"
      ? hasBytes(bytes, [0xff, 0xd8, 0xff])
      : imageType.signature === "png"
        ? hasBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        : hasBytes(bytes, [0x52, 0x49, 0x46, 0x46]) &&
          hasBytes(bytes, [0x57, 0x45, 0x42, 0x50], 8);

  if (!signatureMatches) {
    return { valid: false, reason: "signature_mismatch" };
  }

  return {
    valid: true,
    contentType,
    extension: imageType.extension,
  };
}

export function parseStorageQuotaBytes(configuredMegabytes) {
  const megabytes = configuredMegabytes ?? "250";
  if (!/^\d+$/.test(megabytes)) {
    throw new Error("WARDROBE_STORAGE_QUOTA_MB must be a positive whole number.");
  }

  const numericMegabytes = Number(megabytes);
  if (!Number.isSafeInteger(numericMegabytes) || numericMegabytes < 1) {
    throw new Error("WARDROBE_STORAGE_QUOTA_MB must be a positive whole number.");
  }

  const quotaBytes = numericMegabytes * 1024 * 1024;
  if (!Number.isSafeInteger(quotaBytes)) {
    throw new Error("WARDROBE_STORAGE_QUOTA_MB exceeds the supported range.");
  }
  return quotaBytes;
}
