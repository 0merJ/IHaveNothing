import assert from "node:assert/strict";
import test from "node:test";
import {
  maxImageBytes,
  parseStorageQuotaBytes,
  validateImageBytes,
} from "../src/lib/wardrobe/image-validation.mjs";

test("accepts supported image headers at the file-size limit", () => {
  const cases = [
    ["image/jpeg", [0xff, 0xd8, 0xff], "jpg"],
    ["image/png", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], "png"],
    ["image/webp", [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50], "webp"],
  ];

  for (const [contentType, signature, extension] of cases) {
    assert.deepEqual(
      validateImageBytes(maxImageBytes, contentType, Uint8Array.from(signature)),
      { valid: true, contentType, extension },
    );
  }
});

test("rejects oversized, empty, unsupported, truncated, and MIME-spoofed images", () => {
  assert.equal(
    validateImageBytes(maxImageBytes + 1, "image/png", Uint8Array.of(0x89)).reason,
    "too_large",
  );
  assert.equal(
    validateImageBytes(0, "image/png", Uint8Array.of()).reason,
    "empty",
  );
  assert.equal(
    validateImageBytes(10, "image/gif", Uint8Array.of(0x47, 0x49, 0x46)).reason,
    "unsupported_type",
  );
  assert.equal(
    validateImageBytes(10, "image/png", Uint8Array.of(0x89, 0x50)).reason,
    "signature_mismatch",
  );
  assert.equal(
    validateImageBytes(10, "image/png", Uint8Array.of(0xff, 0xd8, 0xff)).reason,
    "signature_mismatch",
  );
  assert.equal(
    validateImageBytes(10, "toString", Uint8Array.of()).reason,
    "unsupported_type",
  );
});

test("uses a 250 MiB default and rejects unsafe quota configuration", () => {
  assert.equal(parseStorageQuotaBytes(undefined), 250 * 1024 * 1024);
  assert.equal(parseStorageQuotaBytes("1"), 1024 * 1024);

  for (const invalidValue of ["", "0", "-1", "1.5", "9007199254740991"]) {
    assert.throws(() => parseStorageQuotaBytes(invalidValue));
  }
});
